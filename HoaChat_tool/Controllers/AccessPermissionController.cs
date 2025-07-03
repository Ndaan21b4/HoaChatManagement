using Newtonsoft.Json.Linq;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using System.Web;
using System.Web.Mvc;
using System.Web.UI.WebControls;

namespace HoaChat_tool.Controllers
{
    public class AccessPermissionController : BaseController
    {
        private readonly HttpClient _httpClient = new HttpClient();

        // GET: AccessPermission
        public ActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public JsonResult PermissionCollection()
        {
            try
            {
                string relativePath = @"Configs\permission.json";
                string fullPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, relativePath);

                // Step 1: Ensure file exists
                if (!System.IO.File.Exists(fullPath))
                {
                    Directory.CreateDirectory(Path.GetDirectoryName(fullPath)); // Create folder if missing
                    System.IO.File.WriteAllText(fullPath, "[]"); // Write empty array
                }

                // Step 2: Read the content and parse it as a List of Department objects
                string content = System.IO.File.ReadAllText(fullPath);

                // If your file is valid JSON array of objects, this is safe
                var departments = JsonConvert.DeserializeObject<List<Department>>(content);

                return Json(new { code = 200, departments = departments }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, message = "Có lỗi xảy ra: " + ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpPost]
        public JsonResult UpdatePermissionStatus(int departmentId, int roleId, bool status)
        {
            try
            {
                string relativePath = @"Configs\permission.json";
                string fullPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, relativePath);

                // Step 1: Ensure file exists
                if (!System.IO.File.Exists(fullPath))
                {
                    Directory.CreateDirectory(Path.GetDirectoryName(fullPath)); // Create folder if missing
                    System.IO.File.WriteAllText(fullPath, "[]"); // Write empty array
                }

                // Step 2: Read the content and parse it as a List of Department objects
                string content = System.IO.File.ReadAllText(fullPath);

                // If your file is valid JSON array of objects, this is safe
                var departments = JsonConvert.DeserializeObject<List<Department>>(content);
                Department dept = departments.FirstOrDefault(d => d.departmentId == departmentId);

                if (dept != null)
                {
                    // Found the department
                    List<Role> roles = dept.roles;
                    if (roleId == -1)
                    {
                        foreach (var role in roles)
                        {
                            role.status = status;
                        }
                    }
                    else
                    {
                        var role = roles.FirstOrDefault(r => r.roleId == roleId);

                        if (role == null)
                            return Json(new { code = 500, message = "Không tồn tại chức vụ tương ứng" }, JsonRequestBehavior.AllowGet);
                        else role.status = status;
                    }

                    System.IO.File.WriteAllText(fullPath, JsonConvert.SerializeObject(departments, Formatting.Indented));
                    return Json(new { code = 200, message = "Thay đổi thành công" }, JsonRequestBehavior.AllowGet);
                }
                else
                {
                    // Not found
                    return Json(new { code = 500, message = "Không tồn tại phòng ban tương ứng" }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception e)
            {
                return Json(new { code = 500, message = "Có lỗi xảy ra: " + e.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpGet]
        public async Task<JsonResult> UpdateAccessPermission()
        {
            try
            {
                string apiDepartment = $"http://192.168.1.209/api/rolesbydepartment"; // Thay URL API của bạn vào đây
                string permissionFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Configs", "permission.json");

                // Step 1: Get data from API
                string responseJson = await _httpClient.GetStringAsync(apiDepartment);
                JObject apiData = JObject.Parse(responseJson);
                JArray receivedDepartments = (JArray)apiData["data"];
                bool status = (bool)apiData["status"];

                if (status == true)
                {
                    // Step 2: Load existing permission.json
                    string relativePath = @"Configs\permission.json";
                    JArray existingDepartments = LoadOrCreatePermissionJson(relativePath);

                    // Step 3: Sync each department
                    foreach (var receivedDept in receivedDepartments)
                    {
                        int deptId = receivedDept["departmentId"].Value<int>();
                        string deptName = receivedDept["departmentName"].Value<string>();
                        JArray receivedRoles = (JArray)receivedDept["roles"];

                        var existingDept = existingDepartments
                            .FirstOrDefault(d => d["departmentId"].Value<int>() == deptId) as JObject;

                        if (existingDept == null)
                        {
                            // Add new department
                            foreach (var role in receivedRoles)
                            {
                                role["status"] = false;
                            }

                            existingDepartments.Add(new JObject
                            {
                                ["departmentId"] = deptId,
                                ["departmentName"] = deptName,
                                ["roles"] = receivedRoles
                            });
                        }
                        else
                        {
                            JArray existingRoles = (JArray)existingDept["roles"];

                            // Add new roles and preserve existing ones
                            foreach (var newRole in receivedRoles)
                            {
                                int roleId = newRole["roleId"].Value<int>();
                                var match = existingRoles.FirstOrDefault(r => r["roleId"].Value<int>() == roleId);

                                if (match == null)
                                {
                                    newRole["status"] = false;
                                    existingRoles.Add(newRole);
                                }
                                // else: role exists, leave it unchanged
                            }

                            // Remove roles that are no longer in API
                            var filteredRoles = existingRoles
                                .Where(r => receivedRoles.Any(nr => nr["roleId"].Value<int>() == r["roleId"].Value<int>()))
                                .ToList();

                            existingDept["roles"] = new JArray(filteredRoles);
                        }
                    }

                    // Step 4: Remove departments no longer in API
                    var syncedDepartments = existingDepartments
                        .Where(d => receivedDepartments.Any(rd => rd["departmentId"].Value<int>() == d["departmentId"].Value<int>()))
                        .ToList();

                    // Step 5: Save back to permission.json
                    System.IO.File.WriteAllText(permissionFile, JsonConvert.SerializeObject(syncedDepartments, Formatting.Indented));
                    return Json(new { code = 200, message = "Cập nhật thành công" }, JsonRequestBehavior.AllowGet);
                }
                else
                {
                    return Json(new { code = 500, message = "Có lỗi xảy ra: " + (string)apiData["message"] }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, message = "Có lỗi xảy ra: " + ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        public static JArray LoadOrCreatePermissionJson(string relativePath)
        {
            string fullPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, relativePath);
            string folderPath = Path.GetDirectoryName(fullPath);

            // Ensure the folder exists
            if (!Directory.Exists(folderPath))
            {
                Directory.CreateDirectory(folderPath);
            }

            // If the file exists, read and parse it
            if (System.IO.File.Exists(fullPath))
            {
                string content = System.IO.File.ReadAllText(fullPath);
                return JArray.Parse(content);
            }
            else
            {
                // Otherwise, create a new empty array file
                var emptyArray = new JArray();
                System.IO.File.WriteAllText(fullPath, emptyArray.ToString());
                return emptyArray;
            }
        }
    }
    public class Role
    {
        public int roleId { get; set; }
        public string roleName { get; set; }
        public string roleDes { get; set; }
        public bool status { get; set; }
    }

    public class Department
    {
        public int departmentId { get; set; }
        public string departmentName { get; set; }
        public List<Role> roles { get; set; }
    }

    public class ApiResponse
    {
        public bool status { get; set; }
        public string message { get; set; }
        public List<Department> data { get; set; }
    }

}