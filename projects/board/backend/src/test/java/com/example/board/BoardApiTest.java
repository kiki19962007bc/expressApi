package com.example.board;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:test")
@AutoConfigureMockMvc
@Transactional
class BoardApiTest {
    @Autowired
    MockMvc mvc;

    @Test
    void registerThenLogin() throws Exception {
        register("Amy", "amy@example.com");
        mvc.perform(json(post("/api/auth/login"), null,
                        "{\"email\":\"AMY@example.com\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.name").value("Amy"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());
        mvc.perform(json(post("/api/auth/login"), null,
                        "{\"email\":\"amy@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsBadRegistrations() throws Exception {
        register("Amy", "amy@example.com");
        mvc.perform(json(post("/api/auth/register"), null, registration("Amy", "amy@example.com", "password123")))
                .andExpect(status().isConflict());
        mvc.perform(json(post("/api/auth/register"), null, registration("Bob", "bob", "password123")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("email 格式不正確"));
        mvc.perform(json(post("/api/auth/register"), null, registration("Bob", "bob@example.com", "密".repeat(30))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void guestsCanReadButNotWrite() throws Exception {
        mvc.perform(get("/api/feeds")).andExpect(status().isOk());
        mvc.perform(get("/api/feeds/mine")).andExpect(status().isUnauthorized());
        mvc.perform(json(post("/api/feeds"), null, content("hi"))).andExpect(status().isUnauthorized());
    }

    @Test
    void onlyAuthorCanChangeFeedAndComment() throws Exception {
        String amy = register("Amy", "amy@example.com");
        String bob = register("Bob", "bob@example.com");
        int feed = createdId("/api/feeds", amy, "第一篇");
        int comment = createdId("/api/feeds/" + feed + "/comments", bob, "留言");

        mvc.perform(json(put("/api/feeds/" + feed), bob, content("x"))).andExpect(status().isForbidden());
        mvc.perform(json(delete("/api/feeds/" + feed), bob, "")).andExpect(status().isForbidden());
        mvc.perform(json(put("/api/comments/" + comment), amy, content("x"))).andExpect(status().isForbidden());

        mvc.perform(json(put("/api/feeds/" + feed), amy, content("已修改")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("已修改"))
                .andExpect(jsonPath("$.commentCount").value(1));

        // 刪除文章時一併刪除留言
        mvc.perform(json(delete("/api/feeds/" + feed), amy, "")).andExpect(status().isNoContent());
        mvc.perform(get("/api/feeds/" + feed + "/comments")).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(json(put("/api/feeds/" + feed), amy, content("x"))).andExpect(status().isNotFound());
    }

    @Test
    void pagesThroughFeeds() throws Exception {
        String amy = register("Amy", "amy@example.com");
        int first = createdId("/api/feeds", amy, "0");
        for (int i = 1; i <= 20; i++) {
            createdId("/api/feeds", amy, "" + i);
        }
        String page = mvc.perform(json(get("/api/feeds/mine"), amy, ""))
                .andExpect(jsonPath("$.items", hasSize(20)))
                .andExpect(jsonPath("$.hasMore").value(true))
                .andReturn().getResponse().getContentAsString();
        int last = JsonPath.read(page, "$.items[19].id");
        mvc.perform(get("/api/feeds").param("before", "" + last))
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].id").value(first))
                .andExpect(jsonPath("$.hasMore").value(false));
    }

    private String register(String name, String email) throws Exception {
        String body = mvc.perform(json(post("/api/auth/register"), null, registration(name, email, "password123")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private int createdId(String url, String token, String text) throws Exception {
        String body = mvc.perform(json(post(url), token, content(text)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.id");
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder builder, String token, String body) {
        builder.contentType(MediaType.APPLICATION_JSON).content(body);
        return token == null ? builder : builder.header("Authorization", "Bearer " + token);
    }

    private static String registration(String name, String email, String password) {
        return "{\"name\":\"%s\",\"email\":\"%s\",\"password\":\"%s\"}".formatted(name, email, password);
    }

    private static String content(String text) {
        return "{\"content\":\"%s\"}".formatted(text);
    }
}
