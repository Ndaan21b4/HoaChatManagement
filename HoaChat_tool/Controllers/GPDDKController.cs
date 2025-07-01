using HoaChat_tool.Models;
using System;
using System.Linq.Dynamic.Core;
using System.Collections.Generic;
using PMS.Models;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using static PMS.Models.ItemData;
using System.Data;
using Newtonsoft.Json;
using OfficeOpenXml;
using System.IO.IsolatedStorage;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Diagnostics;

namespace HoaChat_tool.Controllers
{
    public class GPDDKController : Controller
    {
        private readonly HoaChat_ToolEntities db = new HoaChat_ToolEntities();
        // GET: HoaChat
        public ActionResult ShowGPDDK()
        {
            return View();
        }


        //START GPDDK
        [HttpPost]
        public JsonResult GetGPDDK(pagination pagination, query query, Sort sort)
        {
            try
            {
                if (query == null)
                {
                    query = new ItemData.query();
                }
                var hoaChatData = db.GPDDKs.Where(h => h.Status != "DELETE").AsQueryable();
                string sortDirection = sort?.sort == "desc" ? "descending" : "ascending";
                string sortField = string.IsNullOrEmpty(sort?.field) ? "STT" : sort.field;
                if (!string.IsNullOrEmpty(query?.CAS))
                {
                    var keyword = query.CAS.ToLower();
                    hoaChatData = hoaChatData.Where(h => h.CAS.Contains(keyword)
                                                    );
                }

                if (!string.IsNullOrEmpty(query?.generalSearch))
                {
                    var keyword = query.generalSearch.ToLower();
                    hoaChatData = hoaChatData.Where(h => h.CAS.Contains(keyword)
                                                    || h.NameVn.Contains(keyword)
                                                    || h.NameUs.Contains(keyword)
                                                    || h.CAS.ToLower().Contains(keyword)
                                                    || h.CT.Contains(keyword)
                                                    || h.HSCode.Contains(keyword)
                                                    || h.LimitOfYear.ToString().Contains(keyword)
                                                    );
                }
                hoaChatData = hoaChatData.OrderBy($"{sortField} {sortDirection}");
                var data = hoaChatData.Skip((pagination.page - 1) * pagination.perpage).Take(pagination.perpage).ToList();
                var pages = (int)Math.Ceiling((double)hoaChatData.Count() / pagination.perpage);
                var total = hoaChatData.Count();
                var meta = new
                {
                    page = pagination.page,
                    pages = pages,
                    perpage = pagination.perpage,
                    total = total,
                    sort = sort.sort,
                    field = sort.field
                };
                return Json(new
                {
                    success = true,
                    meta = meta,
                    data = data
                }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpPost]
        public JsonResult CreateGPDDK(FormCollection form)
        {
            try
            {
                string CAS = form["CAS"];
                string NameVn = form["NameVn"];
                string NameUs = form["NameUs"];
                string HSCode = form["HSCode"];
                string CT = form["CT"];

                if (string.IsNullOrEmpty(CAS) || string.IsNullOrEmpty(NameVn) || string.IsNullOrEmpty(NameUs) || string.IsNullOrEmpty(CT) || string.IsNullOrEmpty(HSCode))
                {
                    return Json(new { success = false, message = "Các trường CAS, Tên, Công thức và HS không được để trống." }, JsonRequestBehavior.AllowGet);
                }
                var hoaChat = new GPDDK
                {
                    CAS = CAS.Trim(),
                    NameVn = NameVn.Trim(),
                    NameUs = NameUs.Trim(),
                    HSCode = HSCode.Trim(),
                    CT = CT.Trim(),
                    Precursor = form["Precursor"],
                    LimitOfYear = string.IsNullOrEmpty(form["LimitOfYear"]) ? (int?)null : int.Parse(form["LimitOfYear"]),
                    Note = form["Note"],
                    Status = "ACTIVE"
                };
                db.GPDDKs.Add(hoaChat);
                db.SaveChanges();
                return Json(new { success = true, message = "Thêm mới thành công!" }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpPost]
        public JsonResult GetGPDDKId(int id)
        {
            var item = db.GPDDKs.FirstOrDefault(x => x.STT == id);
            return Json(new { data = item }, JsonRequestBehavior.AllowGet);
        }

        [HttpPost]
        public JsonResult UpdateGPDDK(FormCollection form)
        {
            try
            {
                int id = int.Parse(form["STT"]);
                var item = db.GPDDKs.FirstOrDefault(x => x.STT == id);

                string CAS = form["CAS"];
                string Name = form["NameVn"];
                string CT = form["CT"];
                if (item == null)
                    return Json(new { success = false, message = "Không tìm thấy bản ghi" });

                if (string.IsNullOrEmpty(CAS) || string.IsNullOrEmpty(Name) || string.IsNullOrEmpty(CT))
                {
                    return Json(new { success = false, message = "Các trường CAS, Tên, Công thức và HS không được để trống." }, JsonRequestBehavior.AllowGet);
                }
                item.CAS = form["CAS"];
                item.NameVn = form["NameVn"];
                item.NameUs = form["NameUs"];
                item.HSCode = form["HSCode"];
                item.CT = form["CT"];
                item.Precursor = form["Precursor"];
                item.LimitOfYear = string.IsNullOrEmpty(form["LimitOfYear"]) ? (int?)null : int.Parse(form["LimitOfYear"]);
                item.Note = form["Note"];
                db.SaveChanges();

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }


        [HttpPost]
        public JsonResult SoftDeleteGPDK(int id)
        {
            try
            {
                var hoachat = db.GPDDKs.FirstOrDefault(h => h.STT == id);
                if (hoachat == null)
                {
                    return Json(new { success = false, message = "Không tìm thấy bản ghi cần xóa." });
                }
                hoachat.Status = "DELETE";
                db.SaveChanges();

                return Json(new { success = true, message = "Xóa thành công." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }


        private string Normalize(string input)
        {
            if (string.IsNullOrWhiteSpace(input)) return "";

            var normalized = input.ToLowerInvariant().Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder();
            foreach (var c in normalized)
            {
                var unicodeCategory = CharUnicodeInfo.GetUnicodeCategory(c);
                if (unicodeCategory != UnicodeCategory.NonSpacingMark)
                {
                    sb.Append(c);
                }
            }
            return sb.ToString().Normalize(NormalizationForm.FormC).Replace(" ", "");
        }

        [HttpPost]
        public JsonResult ImportExcellGPDKserver(HttpPostedFileBase file, string mapping)
        {
            try
            {
                if (file == null || file.ContentLength == 0)
                {
                    return Json(new { success = false, message = "Vui lòng chọn tệp để tải lên." }, JsonRequestBehavior.AllowGet);
                }

                var mappingData = JsonConvert.DeserializeObject<Dictionary<string, string>>(mapping);
                var expectedHeaders = new HashSet<string>(mappingData.Values.Select(s => Normalize(s)));

                var modelList = new List<GPDDK>();

                using (var package = new ExcelPackage(file.InputStream))
                {
                    var worksheet = package.Workbook.Worksheets.FirstOrDefault();
                    int rowCount = worksheet.Dimension.Rows;
                    int colCount = worksheet.Dimension.Columns;

                    if (rowCount < 2 || colCount < 1)
                    {
                        return Json(new { success = false, message = "Tệp không hợp lệ hoặc không có dữ liệu." }, JsonRequestBehavior.AllowGet);
                    }

                    int headerRow = -1;
                    Dictionary<int, string> columnIndexToProp = new Dictionary<int, string>();

                    // 🔍 Tìm dòng tiêu đề
                    for (int row = 1; row <= rowCount; row++)
                    {
                        var rowHeaders = new List<string>();
                        for (int col = 1; col <= colCount; col++)
                        {
                            rowHeaders.Add(Normalize(worksheet.Cells[row, col].Text.Trim()));
                        }

                        Debug.WriteLine($"🔎 Row {row} headers: {string.Join(" | ", rowHeaders)}");

                        if (expectedHeaders.All(h => rowHeaders.Contains(h)))
                        {
                            headerRow = row;
                            for (int col = 1; col <= colCount; col++)
                            {
                                string normalizedHeader = Normalize(worksheet.Cells[row, col].Text.Trim());
                                if (mappingData.Values.Select(Normalize).Contains(normalizedHeader))
                                {
                                    string propName = mappingData
                                        .FirstOrDefault(p => Normalize(p.Value) == normalizedHeader).Key;

                                    if (!string.IsNullOrEmpty(propName))
                                    {
                                        columnIndexToProp[col] = propName;
                                        Debug.WriteLine($"✔ Cột {col} map '{worksheet.Cells[row, col].Text}' ➜ prop: {propName}");
                                    }
                                }
                            }
                            break;
                        }
                    }

                    if (headerRow == -1)
                        return Json(new { success = false, message = "Không tìm thấy dòng tiêu đề phù hợp." });

                    // 📥 Đọc dữ liệu
                    for (int row = headerRow + 1; row <= rowCount; row++)
                    {
                        var model = new GPDDK();
                        bool hasStatus = false;

                        foreach (var kv in columnIndexToProp)
                        {
                            int col = kv.Key;
                            string propName = kv.Value;

                            string cellValue = worksheet.Cells[row, col].Text?.Trim();
                            if (string.IsNullOrEmpty(cellValue)) continue;

                            PropertyInfo propInfo = typeof(GPDDK).GetProperty(propName);
                            if (propInfo != null)
                            {
                                try
                                {
                                    object convertedValue = Convert.ChangeType(cellValue, Nullable.GetUnderlyingType(propInfo.PropertyType) ?? propInfo.PropertyType);
                                    propInfo.SetValue(model, convertedValue);

                                    if (propName == "Status") hasStatus = true;

                                    //  Debug.WriteLine($"➡ Row {row} | Col {col} ➜ {propName} = {convertedValue}");
                                }
                                catch (Exception ex)
                                {
                                    return Json(new { success = false, message = $"Lỗi khi chuyển đổi giá trị cho cột '{propName}': {ex.Message}" });
                                }
                            }
                        }

                        // Gán Status mặc định nếu chưa có
                        if (!hasStatus)
                        {
                            var statusProp = typeof(GPDDK).GetProperty("Status");
                            if (statusProp != null && statusProp.CanWrite)
                            {
                                statusProp.SetValue(model, "ACTIVE");
                            }
                        }

                        modelList.Add(model);
                    }

                    db.GPDDKs.AddRange(modelList);
                    db.SaveChanges();
                }

                return Json(new { success = true, message = $"Thêm thành công {modelList.Count} dòng." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }


        [HttpPost]
        public JsonResult ImportExcellGPDK(HttpPostedFileBase file)
        {
            try
            {
                if (file == null || file.ContentLength == 0)
                {
                    return Json(new { success = false, message = "Vui lòng chọn tệp để tải lên." }, JsonRequestBehavior.AllowGet);
                }

                var mappingData = new Dictionary<string, string>
        {
            { "CAS", "Mã số CAS" },
            { "NameVn", "Tên hóa chất theo tiếng Việt" },
            { "NameUs", "Tên hóa chất theo tiếng Anh" },
            { "HSCode", "Mã số HS(1)" },
            { "CT", "Công thức hóa học" },
            { "Precursor", "Tiền chất" },
            { "LimitOfYear", "Đã có GP (kg/ năm)" },
            { "Note", "Lưu ý đặc biệt" }
        };
                var expectedHeaders = new HashSet<string>(mappingData.Values.Select(s => Normalize(s)));

                var modelList = new List<GPDDK>();

                using (var package = new ExcelPackage(file.InputStream))
                {
                    var worksheet = package.Workbook.Worksheets.FirstOrDefault();
                    if (worksheet == null)
                        return Json(new { success = false, message = "Không tìm thấy sheet trong file." });

                    int rowCount = worksheet.Dimension.Rows;
                    int colCount = worksheet.Dimension.Columns;
                    if (rowCount < 2 || colCount < 1)
                        return Json(new { success = false, message = "Tệp không hợp lệ hoặc không có dữ liệu." });

                    int headerRow = -1;
                    Dictionary<int, string> columnIndexToProp = new Dictionary<int, string>();

                    for (int row = 1; row <= rowCount; row++)
                    {
                        var rowHeaders = new List<string>();
                        for (int col = 1; col <= colCount; col++)
                            rowHeaders.Add(Normalize(worksheet.Cells[row, col].Text.Trim()));

                        if (expectedHeaders.All(h => rowHeaders.Contains(h)))
                        {
                            headerRow = row;
                            for (int col = 1; col <= colCount; col++)
                            {
                                string normalizedHeader = Normalize(worksheet.Cells[row, col].Text.Trim());
                                if (mappingData.Values.Select(Normalize).Contains(normalizedHeader))
                                {
                                    string propName = mappingData.FirstOrDefault(p => Normalize(p.Value) == normalizedHeader).Key;
                                    if (!string.IsNullOrEmpty(propName))
                                        columnIndexToProp[col] = propName;
                                }
                            }
                            break;
                        }
                    }

                    if (headerRow == -1)
                        return Json(new { success = false, message = "Không tìm thấy dòng tiêu đề phù hợp." });

                    for (int row = headerRow + 1; row <= rowCount; row++)
                    {
                        var model = new GPDDK();
                        bool hasStatus = false;

                        foreach (var kv in columnIndexToProp)
                        {
                            int col = kv.Key;
                            string propName = kv.Value;
                            string cellValue = worksheet.Cells[row, col].Text?.Trim();
                            if (string.IsNullOrEmpty(cellValue)) continue;

                            PropertyInfo propInfo = typeof(GPDDK).GetProperty(propName);
                            if (propInfo != null)
                            {
                                try
                                {
                                    object convertedValue = Convert.ChangeType(cellValue, Nullable.GetUnderlyingType(propInfo.PropertyType) ?? propInfo.PropertyType);
                                    propInfo.SetValue(model, convertedValue);
                                    if (propName == "Status") hasStatus = true;
                                }
                                catch (Exception ex)
                                {
                                    return Json(new { success = false, message = $"Lỗi khi chuyển đổi cột '{propName}' dòng {row}: {ex.Message}" });
                                }
                            }
                        }

                        // ❗ Bỏ qua nếu thiếu CAS hoặc NameVn
                        if (string.IsNullOrWhiteSpace(model.CAS) || string.IsNullOrWhiteSpace(model.NameVn))
                            continue;

                        if (!hasStatus)
                            typeof(GPDDK).GetProperty("Status")?.SetValue(model, "ACTIVE");

                        modelList.Add(model);
                    }

                    db.GPDDKs.AddRange(modelList);
                    db.SaveChanges();
                }

                return Json(new { success = true, message = $"Thêm thành công {modelList.Count} dòng." });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }
            
        //END GPDDK
    }
}