using Owin;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Microsoft.AspNet.SignalR;

namespace HoaChat_tool
{
    public class Startup
    {
        public void Configuration(IAppBuilder app)
        {
            // Map SignalR hubs to the app 
            app.MapSignalR();
        }
    }
}