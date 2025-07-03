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
using System.Drawing;
using WebGrease;

namespace HoaChat_tool.Controllers
{
    public class GPDDKController : Controller
    {
        private readonly HoaChat_ToolEntities db = new HoaChat_ToolEntities();
        // GET: HoaChat
        public ActionResult ShowList()
        {
            return View();
        }
        private string CheckCas(string casString)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(casString))
                    return "Mã CAS không được để trống.";

                var casList = casString.Split(';')
                                       .Select(c => c.Trim())
                                       .Where(c => !string.IsNullOrWhiteSpace(c))
                                       .ToList();

                var errorResults = new List<string>();

                foreach (var cas in casList)
                {
                    string[] parts = cas.Split('-');

                    if (parts.Length != 3)
                    {
                        errorResults.Add($"{cas}: Sai định dạng. Đúng định dạng là xxxxxx-yy-z");
                        continue;
                    }

                    if (!int.TryParse(parts[0], out _) || !int.TryParse(parts[1], out _) || !int.TryParse(parts[2], out int checkDigit))
                    {
                        errorResults.Add($"{cas}: Các phần phải là số.");
                        continue;
                    }

                    // Kiểm tra độ dài các phần
                    if (parts[0].Length < 1 || parts[0].Length > 7 || parts[1].Length != 2 || parts[2].Length != 1)
                    {
                        errorResults.Add($"{cas}: Độ dài các phần không hợp lệ. Định dạng đúng: x(1-7)-yy(2)-z(1).");
                        continue;
                    }

                    string numberPart = parts[0] + parts[1];

                    // Tính checksum
                    int calculatedCheckDigit = 0;
                    for (int i = 0; i < numberPart.Length; i++)
                    {
                        char ch = numberPart[numberPart.Length - 1 - i];
                        if (!char.IsDigit(ch))
                        {
                            errorResults.Add($"{cas}: Có ký tự không phải số.");
                            calculatedCheckDigit = -1;
                            break;
                        }

                        int digit = ch - '0';
                        calculatedCheckDigit += digit * (i + 1);
                    }

                    if (calculatedCheckDigit == -1)
                        continue;

                    calculatedCheckDigit %= 10;

                    if (calculatedCheckDigit != checkDigit)
                    {
                        errorResults.Add($"{cas}: Sai số kiểm tra (dự kiến: {calculatedCheckDigit}).");
                    }
                }

                return errorResults.Any() ? string.Join(" | ", errorResults) : "OK";
            }
            catch (Exception ex)
            {
                return "Đã xảy ra lỗi khi kiểm tra mã CAS: " + ex.Message;
            }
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
                var hoaChatData = db.GPDDKs.AsQueryable();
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
                if (string.IsNullOrWhiteSpace(CAS) || string.IsNullOrWhiteSpace(NameVn)
                           || string.IsNullOrWhiteSpace(NameUs) || string.IsNullOrWhiteSpace(CT)
                           || string.IsNullOrWhiteSpace(HSCode))
                {
                    return Json(new { success = false, message = "Các trường CAS, Tên, Công thức và HS không được để trống." }, JsonRequestBehavior.AllowGet);
                }
                //kiemtra CAS hợp lệ
                //string casCheck = CheckCas(CAS);
                //if (casCheck != "OK")
                //{
                //    return Json(new { success = false, message = casCheck }, JsonRequestBehavior.AllowGet);
                //}
                // Kiểm tra trùng mã CAS (so sánh chính xác)
                var DuplicateCas = db.GPDDKs.FirstOrDefault(p => p.CAS.Trim() == CAS.Trim());
                if (DuplicateCas != null)
                {
                    return Json(new { success = false, message = "Mã CAS đã tồn tại trong hệ thống." }, JsonRequestBehavior.AllowGet);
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
                    Note = form["Note"]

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
            if (id <= 0)
            {
                return Json(new { success = false, message = "ID không hợp lệ." }, JsonRequestBehavior.AllowGet);
            }

            var item = db.GPDDKs.FirstOrDefault(x => x.STT == id);
            if (item == null)
            {
                return Json(new { success = false, message = "Không tìm thấy dữ liệu với ID đã cung cấp." }, JsonRequestBehavior.AllowGet);
            }

            return Json(new { success = true, data = item }, JsonRequestBehavior.AllowGet);
        }


        [HttpPost]
        public JsonResult GetGPDDKCas(string Cas)
        {
            if (string.IsNullOrWhiteSpace(Cas))
            {
                return Json(new { success = false, message = "Mã CAS không được để trống." }, JsonRequestBehavior.AllowGet);
            }

            var item = db.GPDDKs.FirstOrDefault(x => x.CAS==(Cas.Trim()));
            if (item == null)
            {
                return Json(new { success = false, message = $"Không tìm thấy dữ liệu với mã CAS: {Cas}" }, JsonRequestBehavior.AllowGet);
            }

            return Json(new { success = true, data = item }, JsonRequestBehavior.AllowGet);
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
                string casCheck = CheckCas(CAS);
                if (casCheck != "OK")
                {
                    return Json(new { success = false, message = casCheck }, JsonRequestBehavior.AllowGet);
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
        public JsonResult SoftDeleteGPDDK(int id)
        {
            try
            {
                var hoachat = db.GPDDKs.FirstOrDefault(h => h.STT == id);
                if (hoachat == null)
                {
                    return Json(new { success = false, message = "Không tìm thấy bản ghi cần xóa." });
                }
                db.GPDDKs.Remove(hoachat);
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


                                    //  Debug.WriteLine($"➡ Row {row} | Col {col} ➜ {propName} = {convertedValue}");
                                }
                                catch (Exception ex)
                                {
                                    return Json(new { success = false, message = $"Lỗi khi chuyển đổi giá trị cho cột '{propName}': {ex.Message}" });
                                }
                            }
                        }

                        // Gán Status mặc định nếu chưa có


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
                var invalidCasList = new List<object>();
                int duplicateCount = 0;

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

                    // Tìm dòng tiêu đề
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
                                }
                                catch (Exception ex)
                                {
                                    return Json(new { success = false, message = $"Lỗi khi chuyển đổi cột '{propName}' dòng {row}: {ex.Message}" });
                                }
                            }
                        }

                        // ✅ Kiểm tra trường bắt buộc
                        var missingFields = new List<string>();
                        if (string.IsNullOrWhiteSpace(model.CAS)) missingFields.Add("Mã CAS");
                        //if (string.IsNullOrWhiteSpace(model.HSCode)) missingFields.Add("Mã HS");
                        //if (string.IsNullOrWhiteSpace(model.CT)) missingFields.Add("Công thức hóa học");

                        if (missingFields.Count > 0)
                        {
                            invalidCasList.Add(new
                            {
                                Row = row,
                                CAS = model.CAS,
                                NameVn = model.NameVn,
                                Error = "Thiếu trường bắt buộc: " + string.Join(", ", missingFields)
                            });
                            continue;
                        }

                        // Kiểm tra mã CAS hợp lệ
                        //string casResult = CheckCas(model.CAS.Trim());
                        //if (casResult != "OK")
                        //{
                        //    invalidCasList.Add(new
                        //    {
                        //        Row = row,
                        //        CAS = model.CAS,
                        //        NameVn = model.NameVn,
                        //        Error = casResult
                        //    });
                        //    continue; // 
                        //}

                        // ❗ Check CAS trùng
                        string casCheck = model.CAS.Trim();
                        bool exists = db.GPDDKs.Any(p => p.CAS.Trim() == casCheck);
                        if (exists)
                        {
                            duplicateCount++;
                            continue;
                        }

                        modelList.Add(model);
                    }

                    db.GPDDKs.AddRange(modelList);
                    db.SaveChanges();
                }

                return Json(new
                {
                    success = true,
                    message = $"Thêm thành công {modelList.Count} dòng. Bỏ qua {duplicateCount} dòng do CAS trùng.",
                    added = modelList.Count,
                    duplicates = duplicateCount,
                    casErrors = invalidCasList

                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message }, JsonRequestBehavior.AllowGet);
            }
        }

        //END GPDDK
    }
}