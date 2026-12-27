package com.dong.hr;

import com.dong.hr.attendance.entity.Attendance;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
public class AttendanceTest {
    @Autowired
    private MockMvc mockMvc;

    @Test
    void callAttendanceStatistic() throws Exception {
        mockMvc.perform(get("/api/attendance/statistic")
                .param("deptId", "3000")
                .param("empno", "82001086")
                .param("strDt", "20261001")
                .param("finDt", "20261031"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callDetailAttendance() throws Exception {
        mockMvc.perform(get("/api/attendance/detail/82001086"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callInsertAttendance() throws Exception {
        String json = """
                {
                    "empno": "82001086",
                    "workDt": "20261024",
                    "checkInDttm": "",
                    "typeCd": "01"
                }
                """;

        mockMvc.perform(post("/api/attendance/insert")
                .content(json)
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callUpdateAttendance() throws Exception {
        // 출근시간이 20261024090000인 근태 ID로 변경 후 실행한다.
        // 09:00~18:00에서 점심시간 1시간을 차감해 workTime은 080000으로 저장된다.
        String json = """
                {
                    "checkOutDttm": "",
                    "typeCd": "01"
                }
                """;

        mockMvc.perform(MockMvcRequestBuilders.patch("/api/attendance/update/31")
                .content(json)
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }

//    @Test
    void callDeleteAttendance() throws Exception {
        // 삭제할 근태 ID로 변경 후 실행한다.
        mockMvc.perform(MockMvcRequestBuilders.delete("/api/attendance/delete/1")
                .header(HttpHeaders.CONTENT_TYPE, "application/json"))
                .andDo(print())
                .andExpect(status().isOk());
    }
}
