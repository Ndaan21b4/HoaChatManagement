using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace HoaChat_tool.Models
{
    public class UserInfo
    {
        public class UserDetail
        {
            public string user { get; set; }
            public string fullName { get; set; }
            public int departmentId { get; set; }
            public string departmentName { get; set; }
            public string email { get; set; }
            public DateTime? birthday { get; set; }
            public string phone { get; set; }
            public string pass { get; set; }
            public List<RoleDetail> roles { get; set; }
        }

        public class RoleDetail
        {
            public int roleId { get; set; }
            public string roleName { get; set; }
            public string roleDes { get; set; }
        }
    }
}