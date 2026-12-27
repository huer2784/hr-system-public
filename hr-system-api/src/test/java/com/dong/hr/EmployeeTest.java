package com.dong.hr;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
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
public class EmployeeTest {
    @Autowired
    private MockMvc mockMvc;

	@Test
	void getEmployeesByDepartment() throws Exception {
		mockMvc.perform(MockMvcRequestBuilders.get("/api/employee/list")
				.param("deptId", "3000"))
				.andDo(print())
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isArray())
				.andExpect(jsonPath("$[*].deptId", everyItem(is("3000"))));
	}
	
//	@Test
	void callListEmployee () throws Exception {
		String json = """
				{
				    "params": {
				        "deptId": "",
				        "deptNm": "",
				        "parentDeptId": "",
				        "managerId": "",
				        "statusCd": ""
				    },
				    "page": {
				        "page": null,
				        "pageSize": null
				    }
				}
				""";
		
		mockMvc.perform(post("/api/employee/list")
		.content(json)
		.header(HttpHeaders.CONTENT_TYPE, "application/json"))
		.andDo(print())
		.andExpect(status().isOk());
	}
	
//	@Test
	void callInsertEmployee () throws Exception{
		String json = """
			    {
			        "empno": "82002087",
			        "name": "홍길동",
			        "deptId": "ROOT",
			        "jobCd": "001",
			        "positionCd": "001",
			        "hireDt": "20260901",
			        "retireDt": "",
			        "statusCd": "01",
			        "telNo": "025557777",
			        "phoneNo": "01011112222"
			    }
			    """;
		
		mockMvc.perform(post("/api/employee/insert")
				.content(json)
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
		;
	}
	
//	@Test
	void callUpdateEmployee() throws Exception{
		String json = """
				{
				    "deptId": "ROOT"
				}
				""";
		
		mockMvc.perform(MockMvcRequestBuilders.patch("/api/employee/update/82001086")
				.content(json)
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
				;
	}
//	@Test
	void callDeleteEmployee() throws Exception{
		mockMvc.perform(MockMvcRequestBuilders.delete("/api/employee/delete/82002087")
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
				;
	}
}
