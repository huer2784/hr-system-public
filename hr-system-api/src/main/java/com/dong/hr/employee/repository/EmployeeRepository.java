package com.dong.hr.employee.repository;

import com.dong.hr.employee.entity.Employee;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, String>
											,JpaSpecificationExecutor<Employee>
{
	@Query(value = """
			SELECT e.*
			FROM employee e
			WHERE e.dept_id = :deptId
			ORDER BY e.empno ASC
			""", nativeQuery = true)
	List<Employee> findEmployeesByDepartment(@Param("deptId") String deptId);
}
