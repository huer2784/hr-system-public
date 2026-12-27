package com.dong.hr;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.annotation.Commit;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.dong.hr.approval.line.repository.ApprovalLineRespository;
import com.dong.hr.employee.repository.EmployeeRepository;

import jakarta.persistence.EntityManager;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
public class ApprovalLineTest {
	@Autowired
	private MockMvc mockMvc;
	
	@Autowired
	private EntityManager entityManager;

	@Autowired
	private ApprovalLineRespository approvalLineRepository;

	@Autowired
	private EmployeeRepository employeeRepository;

//	@Test
	@Transactional
	@Commit
	void callUpdateApprovalLine() throws Exception {
//		Long id = createApprovalLine();
		String json = """
				{
				    "approvalName": "결재선테스트1 수정",
				    "lineDetail": [
				        { "empno": "10000006" },
				        { "empno": "10000007" },
				        { "empno": "10000008" }
				    ]
				}
				""";

		mockMvc.perform(patch("/api/approvalLine/update/{id}", 3)
				.contentType("application/json")
				.content(json))
				.andDo(print())
				.andExpect(status().isOk());

	}

//	@Test
	@Transactional
	@Commit
	void callDeleteApprovalLine() throws Exception {

		mockMvc.perform(delete("/api/approvalLine/delete/{id}", 3))
				.andDo(print())
				.andExpect(status().isOk());
	}

	@Test
	void callGetApprovalLineList() throws Exception {
	    mockMvc.perform(get("/api/approvalLine/list?empno=82001086&deptId="))
	            .andDo(print())
	            .andExpect(status().isOk());
	}
    
//  @Test
  @Transactional
  @Commit
  void callInsertApprovalLine() throws Exception {
      String json = """
              {
                  "empno": "82001086",
                  "approvalLineType": "02",
                  "approvalName": "결재선테스트1",
                  "lineDetail": [
                      { "empno": "10000001" },
                      { "empno": "10000002" },
                      { "empno": "10000003" }
                  ]
              }
              """;

      mockMvc.perform(post("/api/approvalLine/insert")
              .content(json)
              .header(HttpHeaders.CONTENT_TYPE, "application/json"))
              .andDo(print())
              .andExpect(status().isOk());
  }
}	
