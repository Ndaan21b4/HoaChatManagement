using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace HoaChat_tool.Models
{
    public class ItemData
    {
        public class pagination
        {
            public int page { get; set; }
            public int pages { get; set; }
            public int perpage { get; set; }
            public int total { get; set; }
        }
        public class Sort
        {
            public string sort { get; set; }
            public string field { get; set; }
        }
        public class query
        {
            public string No_ { get; set; }
            public string No__2 { get; set; }
            public string No__3 { get; set; }
            public string CAS { get; set; }
            public string generalSearch { get; set; }
            public string Description { get; set; }
            public string Description_2 { get; set; }
            public string Search_Description { get; set; }
            public decimal Inventory { get; set; }
            public string Full_description { get; set; }
            public string Name { get; set; }
            public string Production_BOM_No_ { get; set; }
            public string Routing_No_ { get; set; }
            public string Base_Unit_of_Measure { get; set; }
            public decimal Unit_Price { get; set; }
            public string Gen_Pro_Posting_Group { get; set; }
            public string Product_Group_Code { get; set; }
            public string Service_Item_Group { get; set; }
            public DateTime Last_Date_Modified { get; set; }
        }
        public class meta
        {
            public string field { get; set; }
            public int page { get; set; }
            public int perpage { get; set; }
            public int pages { get; set; }
            public string sort { get; set; }
            public int total { get; set; }
        }
    }
}