using System;
using System.Collections.Generic;
using System.Data.Entity;
using System.IO;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using HoaChat_tool.Models;
using System.Linq.Dynamic.Core;
using Newtonsoft.Json;
using System.IO.Compression;

namespace HoaChat_tool.Controllers
{
    public class LegalController : Controller
    {
        private HoaChatEntities hc = new HoaChatEntities();
        // GET: Legal
        public ActionResult Index()
        {
            return View();
        }
        [HttpPost]
        public JsonResult ShowList(ItemData.pagination pagination, ItemData.Sort sort, ItemData.query query)
        {
            try
            {
                var sortField = sort == null ? "ModifyDate" : (sort.field ?? "ModifyDate");

                if (query == null)
                {
                    query = new ItemData.query();
                }


                if (query.Name == null)
                    query.Name = "";
                if (query.Search_Description == null)
                    query.Search_Description = "";
                else query.Search_Description = query.Search_Description.ToUpper();             

                var dataPO = from p in hc.Legal_documents
                             where p.Name.Contains(query.Name)
                                && (p.Place_of_issue.Contains(query.Search_Description)
                                || p.Manager.Contains(query.Search_Description)
                                )
                             select new 
                             {
                                 ID = p.ID,
                                 Name = p.Name,
                                 Effect = p.Effect,
                                 Place_of_issue = p.Place_of_issue,
                                 Manager = p.Manager,
                                 OriginalPath = p.OriginalPath,
                                 CopyPath = p.CopyPath,
                                 AttackFile = p.AttackFile,
                                 CreateDate = p.CreateDate,
                                 CreateBy = p.CreateBy,
                                 ModifyDate = p.ModifyDate,
                                 ModifyBy = p.ModifyBy,
                                 Status = p.Status,
                                 Notification_period_value = p.Notification_period_value,
                                 Notification_period_unit = p.Notification_period_unit,
                                 Communication = p.Communication
                                 
                             };
                var a = dataPO.ToList();
                dataPO = dataPO.OrderBy($"{sortField} DESC");
                if (sort.sort == "asc")
                {
                    // Sắp xếp giảm dần
                    dataPO = dataPO.OrderBy(sortField);
                }

                var data = dataPO.Skip((pagination.page - 1) * pagination.perpage).Take(pagination.perpage).ToList();
                var pages = (int)Math.Ceiling((double)dataPO.Count() / pagination.perpage);
                var total = dataPO.Count();

                // Return the result for KTDatatable
                return Json(new
                {
                    code = 200,
                    meta = new ItemData.meta()
                    {
                        page = pagination.page,
                        pages = pages,
                        perpage = pagination.perpage,
                        total = total,
                        sort = sort.sort,
                        field = sort.field
                    },
                    data
                }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, msg = ex.Message }, JsonRequestBehavior.AllowGet);
            }

        }
        [HttpPost]
        public JsonResult Add(string legal, HttpPostedFileBase[] files)
        {
            try
            {
                var legal_documents = JsonConvert.DeserializeObject<Legal_documents>(legal);
                string folderName = legal_documents.Name;
                var checkLegal = hc.Legal_documents.FirstOrDefault(x => x.Name == folderName);
                if(checkLegal != null)
                {
                    return Json(new { code = 500, msg = "Tên tài liệu đã tồn tại" }, JsonRequestBehavior.AllowGet);
                }
                if (files != null && files.Length > 0)
                {
                    // Tạo thư mục tạm để chứa file gốc
                    var tempFolderPath = Path.Combine(Server.MapPath("~/Uploads"), folderName);
                    if (!Directory.Exists(tempFolderPath))
                    {
                        Directory.CreateDirectory(tempFolderPath);
                    }

                    // Bước 1: Lưu file vào thư mục tạm
                    foreach (var file in files)
                    {
                        if (file != null && file.ContentLength > 0)
                        {
                            var fileName = Path.GetFileName(file.FileName);
                            var fullPath = Path.Combine(tempFolderPath, fileName);
                            file.SaveAs(fullPath);
                        }
                    }

                    // Bước 2: Nén thư mục tạm thành file ZIP (nằm ngay trong /Uploads)
                    var zipPath = Path.Combine(Server.MapPath("~/Uploads"), folderName + ".zip");
                    if (System.IO.File.Exists(zipPath))
                    {
                        System.IO.File.Delete(zipPath);
                    }

                    ZipFile.CreateFromDirectory(tempFolderPath, zipPath);

                    // Bước 3: Xóa thư mục tạm
                    Directory.Delete(tempFolderPath, true); // true = xóa đệ quy
                }
                legal_documents.AttackFile = "/Uploads/" + folderName;
                legal_documents.CreateDate = DateTime.Now;
                legal_documents.ModifyDate = DateTime.Now;
                hc.Legal_documents.Add(legal_documents);
                hc.SaveChanges();
                return Json(new { code = 200, msg = "Lưu thành công " + folderName }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { code = 500, msg = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }
        [HttpPost]
        public JsonResult Delete(string id)
        {
            try
            {
                if (string.IsNullOrEmpty(id))
                {
                    return Json(new { code = 500, msg = "Giấy tờ không tồn tại" }, JsonRequestBehavior.AllowGet);
                }
                var intId = int.Parse(id);
                var legal = hc.Legal_documents.FirstOrDefault(x => x.ID == intId);
                if(legal == null)
                {
                    return Json(new { code = 500, msg = "Giấy tờ không tồn tại" }, JsonRequestBehavior.AllowGet);
                }
                // Xóa file ZIP nếu tồn tại
                var zipPath = Server.MapPath(legal.AttackFile + ".zip");
                if (System.IO.File.Exists(zipPath))
                {
                    System.IO.File.Delete(zipPath);
                }
                // Xóa bản ghi trong cơ sở dữ liệu
                hc.Legal_documents.Remove(legal);
                hc.SaveChanges();
                return Json(new { code = 200, msg = "Xóa thành công" }, JsonRequestBehavior.AllowGet);

            }
            catch (Exception ex)
            {
                return Json(new { code = 500, msg = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }
    }
}