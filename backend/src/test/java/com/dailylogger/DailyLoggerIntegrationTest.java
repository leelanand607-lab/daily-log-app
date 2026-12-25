package com.dailylogger;

import com.dailylogger.entity.AuthProvider;
import com.dailylogger.entity.User;
import com.dailylogger.repository.UserRepository;
import com.dailylogger.service.DefaultLogTypeSeeder;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class DailyLoggerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DefaultLogTypeSeeder defaultLogTypeSeeder;

    private String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private String registerAndGetToken(String email, String name, String pwd) throws Exception {
        String body = """
                {"uname":"%s","email":"%s","pwd":"%s"}
                """.formatted(name, email, pwd);

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", not(emptyOrNullString())))
                .andExpect(jsonPath("$.user.email").value(email.toLowerCase()))
                .andExpect(jsonPath("$.user.uname").value(name))
                .andReturn();

        return JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    @Test
    void registerSeedsSevenDefaultLogTypesAndJwtProtectsEndpoints() throws Exception {
        mockMvc.perform(get("/api/log-types"))
                .andExpect(status().isUnauthorized());

        String email = uniqueEmail();
        String token = registerAndGetToken(email, "Ada Lovelace", "password123");

        mockMvc.perform(get("/api/log-types")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[0].description").value("Wakeup"))
                .andExpect(jsonPath("$[0].dataType").value("TIME"))
                .andExpect(jsonPath("$[1].description").value("Workout"))
                .andExpect(jsonPath("$[1].dataType").value("DURATION"))
                .andExpect(jsonPath("$[2].description").value("Breakfast"))
                .andExpect(jsonPath("$[2].dataType").value("TEXT"))
                .andExpect(jsonPath("$[3].description").value("Lunch"))
                .andExpect(jsonPath("$[4].description").value("Snacks"))
                .andExpect(jsonPath("$[5].description").value("Dinner"))
                .andExpect(jsonPath("$[6].description").value("Sleep Time"))
                .andExpect(jsonPath("$[6].dataType").value("TIME"))
                .andExpect(jsonPath("$[*].isDefault", everyItem(is(true))));

        // Duplicate registration returns 409
        String dupBody = """
                {"uname":"Ada","email":"%s","pwd":"password123"}
                """.formatted(email);
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(dupBody))
                .andExpect(status().isConflict());

        // Login succeeds with valid credentials
        String loginBody = """
                {"email":"%s","pwd":"password123"}
                """.formatted(email);
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyOrNullString())));
    }

    @Test
    void googleOnlyAccountLoginReturns400WithClearMessage() throws Exception {
        String email = uniqueEmail();
        User googleUser = userRepository.save(new User(
                "Grace Hopper",
                email,
                null,
                AuthProvider.GOOGLE,
                "google-sub-" + UUID.randomUUID()
        ));
        defaultLogTypeSeeder.seedDefaultsForUser(googleUser);

        String loginBody = """
                {"email":"%s","pwd":"any-password"}
                """.formatted(email);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsStringIgnoringCase("google")));
    }

    @Test
    void plannerTransitionsNotDoneToDoneAndSupportsEditableTimestampsAndDashboard() throws Exception {
        String email = uniqueEmail();
        String token = registerAndGetToken(email, "Alan Turing", "enigma123");
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        // Fetch planner -> auto-populates 7 defaults, all NOT_DONE
        MvcResult planResult = mockMvc.perform(get("/api/planner")
                        .param("date", today.toString())
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[*].status", everyItem(is("NOT_DONE"))))
                .andReturn();

        Number wakeupTypeIdNum = JsonPath.read(planResult.getResponse().getContentAsString(), "$[0].logTypeId");
        long wakeupTypeId = wakeupTypeIdNum.longValue();
        Number workoutTypeIdNum = JsonPath.read(planResult.getResponse().getContentAsString(), "$[1].logTypeId");
        long workoutTypeId = workoutTypeIdNum.longValue();

        // Log Wakeup with explicit editable timestamp
        OffsetDateTime customWakeupTime = today.atTime(6, 30).atOffset(ZoneOffset.UTC);
        String logBody = """
                {"logTypeId":%d,"value":"06:30","time":"%s"}
                """.formatted(wakeupTypeId, customWakeupTime.toString());

        MvcResult logResult = mockMvc.perform(post("/api/logs")
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(logBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.value").value("06:30"))
                .andReturn();

        Number logIdNum = JsonPath.read(logResult.getResponse().getContentAsString(), "$.logId");
        long logId = logIdNum.longValue();

        // Edit timestamp and value
        OffsetDateTime editedTime = today.atTime(7, 15).atOffset(ZoneOffset.UTC);
        String editBody = """
                {"value":"07:15","time":"%s"}
                """.formatted(editedTime.toString());

        mockMvc.perform(put("/api/logs/" + logId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(editBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.value").value("07:15"));

        // Verify persisted edited timestamp in planner and DONE status
        MvcResult afterLogPlan = mockMvc.perform(get("/api/planner")
                        .param("date", today.toString())
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("DONE"))
                .andExpect(jsonPath("$[0].logItem.value").value("07:15"))
                .andExpect(jsonPath("$[1].status").value("NOT_DONE"))
                .andReturn();

        String storedTimeStr = JsonPath.read(afterLogPlan.getResponse().getContentAsString(), "$[0].logItem.time");
        assertEquals(editedTime.toInstant(), OffsetDateTime.parse(storedTimeStr).toInstant());

        // Log Workout too
        String workoutBody = """
                {"logTypeId":%d,"value":"45","time":"%s"}
                """.formatted(workoutTypeId, today.atTime(8, 0).atOffset(ZoneOffset.UTC));
        mockMvc.perform(post("/api/logs")
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(workoutBody))
                .andExpect(status().isCreated());

        // Dashboard aggregation reflects 2 done, 5 not done today
        mockMvc.perform(get("/api/dashboard")
                        .param("days", "7")
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.loggedToday").value(2))
                .andExpect(jsonPath("$.summary.notDoneToday").value(5))
                .andExpect(jsonPath("$.summary.totalLogsInRange").value(2))
                .andExpect(jsonPath("$.barChart", hasSize(7)))
                .andExpect(jsonPath("$.barChart[6].doneCount").value(2))
                .andExpect(jsonPath("$.barChart[6].notDoneCount").value(5))
                .andExpect(jsonPath("$.pieChart[?(@.name=='Unlogged / Not Done')].value", contains(5)))
                .andExpect(jsonPath("$.recentLogs", hasSize(2)));

        // Deleting a log flips the corresponding planner item back to NOT_DONE
        mockMvc.perform(delete("/api/logs/" + logId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/planner")
                        .param("date", today.toString())
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("NOT_DONE"))
                .andExpect(jsonPath("$[1].status").value("DONE"));
    }

    @Test
    void customLogTypeCanBeCreatedUpdatedAddedToPlanAndDeleted() throws Exception {
        String email = uniqueEmail();
        String token = registerAndGetToken(email, "Margaret Hamilton", "apollo11");
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        // Create custom log type
        MvcResult createTypeRes = mockMvc.perform(post("/api/log-types")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"description":"Water Intake","dataType":"NUMBER","isDefault":false}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.description").value("Water Intake"))
                .andExpect(jsonPath("$.dataType").value("NUMBER"))
                .andExpect(jsonPath("$.isDefault").value(false))
                .andReturn();

        long customTypeId = ((Number) JsonPath.read(createTypeRes.getResponse().getContentAsString(), "$.logTypeId")).longValue();

        // Update its dataType inline
        mockMvc.perform(patch("/api/log-types/" + customTypeId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"dataType":"BOOLEAN"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dataType").value("BOOLEAN"));

        // Add to today's plan
        MvcResult addPlanRes = mockMvc.perform(post("/api/planner")
                        .param("tz", "UTC")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"logTypeId":%d,"planDate":"%s"}
                                """.formatted(customTypeId, today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("NOT_DONE"))
                .andReturn();

        long planId = ((Number) JsonPath.read(addPlanRes.getResponse().getContentAsString(), "$.planId")).longValue();

        // Remove from day
        mockMvc.perform(delete("/api/planner/" + planId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        // Delete log type cleanly
        mockMvc.perform(delete("/api/log-types/" + customTypeId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void devDummyUsersAreSeededAndCanSignIn() throws Exception {
        for (String email : new String[]{"alex@daylog.dev", "priya@daylog.dev", "jordan@daylog.dev"}) {
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email":"%s","pwd":"password123"}
                                    """.formatted(email)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.token", not(emptyOrNullString())))
                    .andExpect(jsonPath("$.user.email").value(email));
        }
    }
}
