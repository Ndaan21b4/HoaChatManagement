using Microsoft.AspNet.SignalR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace HoaChat_tool
{
    public class NotificationHub : Hub
    {
        public void NotifyClients(string message)
        {
            // Send the message to all connected clients
            Clients.All.receiveNotification(message);
        }

        public void NotifyDataChange()
        {
            // Send the message to all connected clients
            Clients.All.refreshNotiCutting();
        }
    }
}