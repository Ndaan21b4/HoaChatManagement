using HoaChat_tool.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Policy;
using System.Web;
using System.Web.Mvc;

namespace HoaChat_tool.Controllers
{
    public class BaseController : Controller
    {
        protected override void OnActionExecuting(ActionExecutingContext filterContext)
        {
            if (Session["User"] == null)
            {
                filterContext.Result = new RedirectToRouteResult(
                    new System.Web.Routing.RouteValueDictionary(new { controller = "Authentication", action = "Login" }));
                filterContext.HttpContext.Response.StatusCode = 302;
                filterContext.HttpContext.Response.Redirect(Url.Action("Login", "Authentication"));
                //filterContext.HttpContext.Response.Redirect(Url.Action("Login", "Auth"));
                //filterContext.HttpContext.ApplicationInstance.CompleteRequest();
                return;
            }

            var getUrl = filterContext.HttpContext.Request.Url.AbsolutePath;
            var UrlReferrer = filterContext.HttpContext.Request.UrlReferrer;
            var method = filterContext.HttpContext.Request.HttpMethod;
            var getAllPermissions = Session["AllPermissions"] as List<Permission>;
            var checkPermission = getAllPermissions.FirstOrDefault(x => x.UrlFunction == getUrl);
            if (checkPermission != null)
            {
                if (Session["UserPermissions"] != null)
                {
                    var listUserPermissions = Session["UserPermissions"] as List<int?>;
                    var checkUserPermission = listUserPermissions.Any(x => x == checkPermission.Id);
                    if (!checkUserPermission)
                    {
                        if (method == "POST")
                        {
                            var jsonData = new
                            {
                                code = 401,
                                msg = "Bạn không có quyền để thực hiện điều này!"
                            };
                            filterContext.Result = new JsonResult
                            {
                                Data = jsonData,
                                JsonRequestBehavior = JsonRequestBehavior.AllowGet // Cho phép GET nếu cần
                            };
                        }
                        else if (method == "GET")
                        {
                            Session["PermitAnnounce"] = false;
                            if (UrlReferrer != null)
                            {
                                filterContext.Result = new RedirectResult(UrlReferrer.ToString());
                            }
                            else
                            {
                                filterContext.Result = new RedirectToRouteResult(
                                new System.Web.Routing.RouteValueDictionary(new { controller = "Home", action = "Index" }));
                            }
                        }
                        else
                        {
                            filterContext.Result = new RedirectToRouteResult(
                                new System.Web.Routing.RouteValueDictionary(new { controller = "Home", action = "Index" }));
                        }
                    }
                }

            }
        }

        public JsonResult ResetPermit()
        {
            Session["PermitAnnounce"] = true;
            return Json(new { code = 200 }, JsonRequestBehavior.AllowGet);
        }
    }
}