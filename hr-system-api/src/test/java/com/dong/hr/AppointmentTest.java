package com.dong.hr;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
public class AppointmentTest {
    @Autowired
    private MockMvc mockMvc;

//    @Test
    void callListAppointment() throws Exception {
        String json = """
                {
                    "params": {
                        "empno": "10000009",
                        "appointmentDt": "",
                        "appointmentTypeCd": "",
                        "prevDeptId": "",
                        "nextDeptId": ""
                    },
                    "page": {
                        "page": 0,
                        "pageSize": 10
                    }
                }
                """;

        mockMvc.perform(post("/api/appointment/list")
                .content(json)
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callInsertAppointment() throws Exception {
        String json = """
                {
                    "empno": "10000009",
                    "appointmentDt": "20261018",
                    "appointmentTypeCd": "01",
                    "prevDeptId": "3000",
                    "nextDeptId": "4000",
                    "prevPositionCd": "",
                    "nextPositionCd": "",
                    "prevJobId": "",
                    "nextJobId": "",
                    "reason": "발령 등록 테스트 재등록",
                    "statusCd": "01"
                }
                """;

        mockMvc.perform(post("/api/appointment/insert")
                .content(json)
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    void callUpdateAppointment() throws Exception {
        String json = """
                {
                    "reason": "발령 수정 테스트"
                }
                """;

        mockMvc.perform(MockMvcRequestBuilders.patch("/api/appointment/update/2")
                .content(json)
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callDeleteAppointment() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.delete("/api/appointment/delete/1")
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }
}
