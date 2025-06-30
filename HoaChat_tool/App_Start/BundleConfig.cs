using System.Web;
using System.Web.Optimization;

namespace HoaChat_tool
{
    public class BundleConfig
    {
        // For more information on bundling, visit https://go.microsoft.com/fwlink/?LinkId=301862
        public static void RegisterBundles(BundleCollection bundles)
        {
            bundles.Add(new ScriptBundle("~/bundles/common").Include(
              "~/assets/js/Layout/layout.js"));
            // Bundle for plugins
            bundles.Add(new ScriptBundle("~/bundles/plugins").Include(
                        "~/assets/plugins/global/plugins.bundle.js",
                        "~/assets/plugins/custom/prismjs/prismjs.bundle.js",
                        "~/assets/js/scripts.bundle.js"));

            // Bundle for custom scripts
            bundles.Add(new ScriptBundle("~/bundles/custom").Include(
                        "~/assets/js/pages/crud/forms/widgets/select2.js",
                         "~/assets/plugins/custom/jstree/jstree.bundle.js",

                        "~/assets/js/Layout/search_plugin.js",
                        //"~/assets/js/Auth/Login.js",
                        "~/Scripts/jquery.signalR-2.4.3.min.js"));

            bundles.Add(new ScriptBundle("~/bundles/jquery").Include(
                                      "~/Scripts/jquery-3.7.0.js"));

            bundles.Add(new ScriptBundle("~/bundles/jqueryval").Include(
                        "~/Scripts/jquery.validate*"));

            // Use the development version of Modernizr to develop with and learn from. Then, when you're
            // ready for production, use the build tool at https://modernizr.com to pick only the tests you need.
            bundles.Add(new ScriptBundle("~/bundles/modernizr").Include(
                        "~/Scripts/modernizr-*"));

            bundles.Add(new Bundle("~/bundles/bootstrap").Include(
                      "~/Scripts/bootstrap.js"));

            bundles.Add(new StyleBundle("~/Content/css").Include(
                      "~/Content/bootstrap.css",
                      "~/Content/site.css"));
            BundleTable.EnableOptimizations = true;
        }
    }
}
