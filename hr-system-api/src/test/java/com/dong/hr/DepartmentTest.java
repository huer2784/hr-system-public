package com.dong.hr;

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
public class DepartmentTest {
    @Autowired
    private MockMvc mockMvc;
	
	@Test
	void callListDepartment () throws Exception {
		mockMvc.perform(
					get("/api/department/list")
					.param("statusCd", "01")
			)
		.andDo(print())
		.andExpect(status().isOk());
		
	}
	
//	@Test
	void callInsertDepartment () throws Exception{
		String json = """
				{
				    "deptId": "TEST",
				    "deptNm": "테스트부서",
				    "parentDeptId": "ROOT",
				    "managerId": "82001086",
				    "sortOrder": 9
				}
				""";
		
		mockMvc.perform(post("/api/department/insert")
				.content(json)
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
		;
	}
	
//	@Test
	void callUpdateDepartment() throws Exception{
		String json = """
				{
				    "deptNm": "변경된부서",
				    "parentDeptId": "ROOT",
				    "managerId": ""
				}
				""";
		
		mockMvc.perform(MockMvcRequestBuilders.patch("/api/department/update/TEST")
				.content(json)
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
				;
	}
	
//	@Test
	void callDeleteDeparment() throws Exception {
		mockMvc.perform(MockMvcRequestBuilders.delete("/api/department/delete/TEST")
				.header(HttpHeaders.CONTENT_TYPE, "application/json"))
				.andDo(print())
				.andExpect(status().isOk())
				;
	}
	
}
