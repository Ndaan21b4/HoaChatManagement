using HoaChat_tool.Models;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using System.Web;
using System.Web.Mvc;
using static HoaChat_tool.Models.UserInfo;
using System.IO;
using Newtonsoft.Json.Linq;
namespace HoaChat_tool.Controllers
{
    public class AuthenticationController : Controller
    {
        private readonly static PMSEntities _dbContext = new PMSEntities();
        private readonly HttpClient _httpClient = new HttpClient();
        // GET: Authentication
        public ActionResult Login()
        {
            return View();
        }

        [HttpPost]
        public async Task<JsonResult> LogIn(string username, string password)
        {
            try
            {
                string apiLoginUser = $"http://office.haphan.com/account/loginapi?username={username}&password={password}"; // Thay URL API của bạn vào đây
                HttpResponseMessage response = await _httpClient.GetAsync(apiLoginUser);

                if (response.IsSuccessStatusCode)
                {
                    string jsonData = await response.Content.ReadAsStringAsync();
                    // Deserialize JSON để lấy giá trị `status`
                    var apiResponse = JsonConvert.DeserializeObject<UserResponse>(jsonData);
                    if (!apiResponse.status)
                    {
                        return Json(new { code = 500, message = apiResponse.message });
                    }
                    var getUsers = apiResponse.data;
                    var acceptRoles = new List<string> { "Admin", "Manager", "Staff" };
                    string checkPermission = CheckPermission(getUsers);
                    if (checkPermission == "OK")
                    {
                        Session["User"] = getUsers;
                        Session["Name"] = getUsers.fullName;
                        var permissionIds = _dbContext.RoleOfUsers
                                            .Where(ur => ur.Username == getUsers.user)
                                            .SelectMany(ur => _dbContext.PermissionOfRoles.Where(por => por.RoleId == ur.RoleId).Select(p => p.PermissionId))
                                            .Distinct()
                                            .ToList();
                        var getAllPermissions = _dbContext.Permissions.ToList();
                        Session["AllPermissions"] = getAllPermissions;
                        Session["UserPermissions"] = permissionIds;
                        Session["PermitAnnounce"] = true;
                        return Json(new { code = 200, message = "Đăng nhập thành công" });
                    }
                    else
                    {
                        return Json(new { code = 500, message = checkPermission });
                    }
                }
                else
                {

                    return Json(new { code = 500, msg = "Lỗi: " + response.StatusCode });
                }
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, message = "Có lỗi xảy ra: " + ex.Message });
            }
        }

        public string CheckPermission(UserDetail user)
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
            Department dept = departments.FirstOrDefault(d => d.departmentId == user.departmentId);

            if(dept == null)
            {
                return "Lỗi không tìm thấy phòng ban\nHãy liên hệ Admin để khắc phục!";
            }
            else
            {
                List<Role> roles = dept.roles;
                List<RoleDetail> userRole = user.roles;
                Role role = new Role();
                foreach(var item in userRole)
                {
                    role = roles.FirstOrDefault(r => r.roleId == item.roleId);
                    if (role != null)
                    {
                        if (role.status == true)
                            return "OK";
                        else return "Tài khoản không có quyền truy cập trang web!";
                    }
                }

                return "Lỗi không tìm thấy chức vụ\nHãy liên hệ Admin để khắc phục!";
            }
        }

        [HttpPost]
        public JsonResult Logout(LoginRequest loginRequest)
        {
            try
            {
                HttpContext.Session.Clear();
                return Json(new { code = 200, message = "Đăng xuất thành công." });
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, message = "Có lỗi xảy ra: " + ex.Message });
            }
        }

        public class LoginRequest
        {
            public string __RequestVerificationToken { get; set; }
            public string user { get; set; }
            public string pass { get; set; }

        }


        public class UserResponse
        {
            public bool status { get; set; }
            public string message { get; set; }
            public UserDetail data { get; set; }
        }

        public class ListUserResponse
        {
            public bool status { get; set; }
            public string message { get; set; }
            public List<UserDetail> data { get; set; }
        }



        [HttpGet]
        public JsonResult GetAllPermission()
        {
            try
            {
                var getAll = _dbContext.Permissions.Select(x => new
                {
                    x.Id,
                    x.Name
                }).ToList();
                return Json(new { code = 200, data = getAll }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, msg = "Lỗi: " + ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpGet]
        public async Task<JsonResult> GetAllUser()
        {
            string apiListUser = "http://office.haphan.com/Api/APIUsers";
            try
            {
                HttpResponseMessage response = await _httpClient.GetAsync(apiListUser);
                if (response.IsSuccessStatusCode)
                {
                    string jsonData = await response.Content.ReadAsStringAsync();
                    // Deserialize JSON để lấy giá trị `status`
                    var apiResponse = JsonConvert.DeserializeObject<ListUserResponse>(jsonData);
                    var listUsers = apiResponse.data;

                    var getData = listUsers.Where(u => u.departmentId == 6 || u.departmentId == 11 || u.departmentId == 19).Select(x => new
                    {
                        x.user,
                        x.fullName
                    }).ToList();
                    return Json(new { code = 200, data = getData }, JsonRequestBehavior.AllowGet);
                }
                else
                {

                    return Json(new { code = 500, msg = "Lỗi: " + response.StatusCode }, JsonRequestBehavior.AllowGet);
                }
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, msg = "Lỗi: " + ex.Message }, JsonRequestBehavior.AllowGet);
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
    }
}