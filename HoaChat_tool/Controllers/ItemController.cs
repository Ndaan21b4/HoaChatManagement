using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using HoaChat_tool.Models;
using System.Data.Entity;
using System.Linq.Dynamic.Core;

namespace HoaChat_tool.Controllers
{
    public class ItemController : Controller
    {
        private readonly static PMSEntities db = new PMSEntities();
        // GET: Item
        public ActionResult Index()
        {
            return View();
        }
        [HttpPost]
        public JsonResult ShowList(ItemData.pagination pagination, ItemData.Sort sort, ItemData.query query)
        {
            try
            {
                var sortField = sort == null ? "Last_Date_Modified" : (sort.field ?? "Last_Date_Modified");

                if (query == null)
                {
                    query = new ItemData.query();
                }

                var dateDefault = new DateTime();
                var startDate = "";

                if (query.No_ == null)
                    query.No_ = "";
                else query.No_ = query.No_.ToUpper();
                if (query.No__2 == null)
                    query.No__2 = "";
                else query.No__2 = query.No__2.ToUpper();
                if (query.Search_Description == null)
                    query.Search_Description = "";
                else query.Search_Description = query.Search_Description.ToUpper();
                if (query.Routing_No_ == null)
                    query.Routing_No_ = "";
                if (query.Last_Date_Modified == dateDefault)
                    startDate = "";
                else startDate = query.Last_Date_Modified.ToString("yyyy-MM-dd");

                var dataPO = from p in db.HAPHAN_GOLIVE_Item
                             where p.No__2.Contains(query.No__2)
                                &&( p.No_.Contains(query.Search_Description)
                                || p.Search_Description.Contains(query.Search_Description)
                                || p.Description_2.Contains(query.Search_Description)
                                || p.Description.Contains(query.Search_Description))
                                && DbFunctions.TruncateTime(p.Last_Date_Modified).ToString().Contains(startDate)
                                && p.Inventory_Posting_Group == "HOACHAT"
                                && !string.IsNullOrEmpty(p.No__2)
                             select new ItemData.query()
                             {
                                 No_ = p.No_,
                                 No__2 = p.No__2,
                                 Description = p.Description,
                                 Search_Description = p.Search_Description,
                                 Description_2 = p.Description_2,
                                 Inventory = db.HAPHAN_GOLIVE_Item_Ledger_Entry
                                    .Where(i => i.Item_No_ == p.No_ && i.Open == 1)
                                    .Sum(x => (decimal?)x.Remaining_Quantity) ?? 0,
                                 Base_Unit_of_Measure = p.Base_Unit_of_Measure,
                                 Unit_Price = p.Unit_Price,
                                 Last_Date_Modified = p.Last_Date_Modified,
                             };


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
    }
}