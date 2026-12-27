package com.dong.hr;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.Commit;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
public class LeaveTest {
    @Autowired
    private MockMvc mockMvc;

    @Test
    @Transactional
    @Commit
    void callInsertLeave() throws Exception {
        String json = """
                {
                    "empno": "82001086",
                    "typeCd": "01",
                    "applyDt": "20261112",
                    "leaveStrDt": "20261116",
                    "leaveFinDt": "20261117",
                    "dayCnt": 2,
                    "reason": "휴가 등록 테스트",
                    "approvalLineId": 6
                }
                """;

        mockMvc.perform(post("/api/leave/insert")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
//    @Transactional
//    @Commit
    void callUpdateLeave() throws Exception {
        String json = """
                {
                    "leaveStrDt": "20261118",
                    "leaveFinDt": "20261120",
                    "dayCnt": 11,
                    "reason": "휴가 수정 테스트"
                }
                """;

        mockMvc.perform(patch("/api/leave/update/{id}", 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
//    @Transactional
//    @Commit
    void callDeleteLeave() throws Exception {
        mockMvc.perform(delete("/api/leave/delete/1", 1L))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callListLeave() throws Exception {
        String json = """
                {
                    "params": {
                        "empno": "82001086",
                        "deptId": "3000"
                    },
                    "page": {
                        "page": 0,
                        "pageSize": 10
                    }
                }
                """;

        mockMvc.perform(get("/api/leave/list")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.contents").isArray())
                .andExpect(jsonPath("$.page.page").value(0))
                .andExpect(jsonPath("$.page.pageSize").value(10));
    }
}
