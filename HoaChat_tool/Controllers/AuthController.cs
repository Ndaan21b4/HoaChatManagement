using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using System.Web;
using System.Web.Mvc;

namespace HoaChat_tool.Controllers
{
    public class AuthController : Controller
    {
        // GET: Auth
        public ActionResult Index()
        {
            return View();
        }

        public ActionResult login()
        {
            return View();
        }

        [HttpPost]
        public async Task<JsonResult> Login(string username, string password)
        {

            string ApiUrl = "http://office.haphan.com/Api/APIUsers";


            using (HttpClient client = new HttpClient())
            {
                var response = await client.GetAsync(ApiUrl);

                if (!response.IsSuccessStatusCode)
                {
                    return Json(new { success = false, message = "Lỗi khi gọi API." });

                }
                string json = await response.Content.ReadAsStringAsync();
                JObject obj = JObject.Parse(json);
                Console.WriteLine(obj.ToString());
                if (obj["status"]?.ToObject<bool>() == false)
                {
                    return Json(new { success = false, message = "Lỗi khi gọi API." });
                }
                JArray users = (JArray)obj["data"];

                // Dùng LINQ để tìm username trùng
                var matchedUser = users.FirstOrDefault(u =>
                    (string)u["username"] == username
                );
                if (matchedUser != null)
                {
                    string hashedPassword = matchedUser["pass"]?.ToString();
                    var rolesArray = matchedUser["roles"] as JArray;
                    var firstRole = rolesArray?.FirstOrDefault();
                    if(hashedPassword == password)
                 //   if (BCrypt.Net.BCrypt.Verify(password, hashedPassword))
                    {
                        var user = new
                        {
                            user = matchedUser["user"]?.ToString(),
                            fullname = matchedUser["fullname"]?.ToString(),
                            departmentName = matchedUser["departmentName"]?.ToString(),
                            email = matchedUser["email"]?.ToString(),
                            phone = matchedUser["phone"]?.ToString(),
                            roleId = firstRole?["roleId"]?.ToObject<int>(),
                            roleName = firstRole?["roleName"]?.ToString(),
                            roleDescription = firstRole?["roleDes"]?.ToString()
                        };
                        Session["user"] = user;
                        return Json(new { success = true, message = "Login successful.", user= user });
                    }
                    else
                    {
                        return Json(new { success = false, message = "Sai mật khẩu." });
                    }
                }
                else
                {
                    return Json(new { success = false, message = "Tài khoản không tồn tại." });
                }

                    return Json(new { success = false, message = "API trả về dữ liệu sai." });
            }
        }
    }
}