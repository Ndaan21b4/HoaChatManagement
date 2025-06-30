
$(document).on({
    ajaxSend: function (event, jqXHR, settings) {
        // Lọc các yêu cầu Ajax đến server
        if (settings.url != "/Home/GetBomNotify" && settings.url != "/Home/GetLSXNotify" && settings.url != "/Home/GetCuttingNotify" && !settings.url.startsWith("http")) {
            $("#wait").attr("hidden", false);
        }
    },
    ajaxStop: function (event, jqXHR, settings) {
        // Kiểm tra nếu không còn yêu cầu Ajax nào
        $("#wait").attr("hidden", true);
    }
});

var connectionLayout = $.connection.notificationHub;

$.connection.hub.start().done(function () {
    console.log("đã kết nối");
});

/*GetBomNotify();*/
$(function ReadtSt() {
    var ready = localStorage.getItem("ready");
    console.log(localStorage.getItem("ready"))
    if (ready == "false") {
        GetLSXNoti();
        GetCutNotify();
        localStorage.setItem("ready", "true");
    } else {
        UpdateLSXNo(localStorage.getItem("countNoLSX"), localStorage.getItem("listNoLSX"))
        UpdateLSXChange(localStorage.getItem("countChangeLSX"), localStorage.getItem("listChangeLSX"))
        UpdateCutNotify(localStorage.getItem("cutTotal"), localStorage.getItem("cutNotifies"))
    }
})

connectionLayout.client.refreshNotiCutting = function () {
    GetCutNotify();
};

connectionLayout.client.notify = function (message) {
    //if (message.includes("PO")) {
    //    localStorage.setItem("isNotify", false);
    //    GetBomNotify();
    //}
    if (message.includes("LSX")) {
        GetLSXNoti();
    }
    //if (message.includes("Cutting")) {
    //    GetCutNotify();
    //}
    
};

function UpdateTotalNoti() {
    var totalBom = 0;
    var totalLSXNo = 0;
    var totalLSXChange = 0;
    var totalCut = 0;
    if (localStorage.getItem("cutTotal") != null) {
        totalCut = Number(localStorage.getItem("cutTotal"))
    }
    //if (localStorage.getItem("bomTotal") != null) {
    //    totalBom = Number(localStorage.getItem("bomTotal"))
    //}
    if (localStorage.getItem("countNoLSX") != null) {
        totalLSXNo = Number(localStorage.getItem("countNoLSX"))
    }
    if (localStorage.getItem("countChangeLSX") != null) {
        totalLSXChange = Number(localStorage.getItem("countChangeLSX"))
    }
    $("span[name='numberNotifi']").text(totalCut + totalLSXNo + totalLSXChange);
}

function GetCutNotify() {

    $.ajax({
        url: "/Home/GetCuttingNotify",
        type: "GET",
        success: function (response) {
            if (response.code == 200) {
                localStorage.setItem("cutNotifies", JSON.stringify(response.getCutTrueNoti));
                localStorage.setItem("cutTotal", response.countCutTrue);
                UpdateCutNotify(localStorage.getItem("cutTotal"), localStorage.getItem("cutNotifies"))
            }
        }
    })
}

function UpdateCutNotify(totalUnread, notifies) {
    if (notifies === null) {
        return;
    }
    $("#notifications_cut").empty();
    notifies = JSON.parse(notifies);
    notifies.forEach(function (value, index) {
        var string = `
            <div class="notification ${value.Status != true ? 'status-false' : ''} cut" style="cursor: pointer" data-id="${value.Id}" data-name="${value.CuttingDieMoldName}">
                <div class="notification mb-2">
                    <div class="notification-link rounded d-flex align-items-center">
                        <div class="symbol symbol-50 mr-3">
                            <div class="symbol-label">
                                <i class="flaticon-bell text-danger icon-lg"></i>
                            </div>
                        </div>
                        <div class="notification-text d-flex align-items-center">
                            <div class="font-weight-normal text-dark-75 text-hover-primary font-size-lg mb-1">
                                ${value.Message}
                            </div>
                        </div>
                        ${value.Status != true ? `<button class="delete-cut-btn delete-noti-btn" data-id="${value.Id}">X</button>` : ''}
                    </div>
                </div>
            </div>
        `;
        $("#notifications_cut").append(string);
        $("span[name='numNotiCut']").text(totalUnread);
    })


    $(".cut").on("click", function () {
        var id = ($(this).data("id"));
        var name = ($(this).data("name"));
        var notifies = JSON.parse(localStorage.getItem("cutNotifies"));
        var totalBom = localStorage.getItem("cutTotal");
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0 && getRightNoti[0].Status == true) {
            $.ajax({
                url: "/Home/ClickCutNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        getRightNoti[0].Status = false;
                        $("span[name='numNotiCut']").text(Number(totalBom) - 1);
                        localStorage.setItem("cutNotifies", JSON.stringify(notifies));
                        localStorage.setItem("cutTotal", Number(totalBom) - 1);
                        UpdateCutNotify(localStorage.getItem("cutTotal"), localStorage.getItem("cutNotifies"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }

        
        localStorage.setItem("notiCut", name);
        //localStorage.setItem("notiDimension", Dimension);
        //localStorage.setItem("notiMachineStatus", MachineStatus);

        setTimeout(() => {
            window.location.href = "/CuttingDieMold/Index";
        }, 500)
    })

    // Gán sự kiện xóa cho nút "X"
    $(".delete-cut-btn").on("click", function (e) {
        e.stopPropagation(); // Ngừng sự kiện click trên phần tử bom
        var id = $(this).data("id");
        var notifies = JSON.parse(localStorage.getItem("cutNotifies"));
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0) {
            $.ajax({
                url: "/Home/DeleteCutNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        // Xóa thông báo khỏi danh sách
                        notifies = notifies.filter(n => n.Id !== id);
                        localStorage.setItem("cutNotifies", JSON.stringify(notifies));
                        UpdateBomNotify(localStorage.getItem("cutTotal"), localStorage.getItem("cutNotifies"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }
    });

    UpdateTotalNoti()
}

function GetBomNotify() {
    
    //if (localStorage.getItem("isNotify") == null || localStorage.getItem("isNotify") == "false") {
    //    $.ajax({
    //        url: "/Home/GetBomNotify",
    //        type: "GET",
    //        success: function (response) {
    //            if (response.code == 200) {
    //                localStorage.setItem("bomNotifies", JSON.stringify(response.notifies));
    //                localStorage.setItem("bomTotal", response.countTotal);
    //                UpdateBomNotify(localStorage.getItem("bomTotal"), localStorage.getItem("bomNotifies"))
    //            }
    //        }
    //    })
    //    localStorage.setItem("isNotify", true)
    //} else {
    //    UpdateBomNotify(localStorage.getItem("bomTotal"), localStorage.getItem("bomNotifies"))
    //}

    $.ajax({
        url: "/Home/GetBomNotify",
        type: "GET",
        success: function (response) {
            if (response.code == 200) {
                localStorage.setItem("bomNotifies", JSON.stringify(response.notifies));
                localStorage.setItem("bomTotal", response.countTotal);
                UpdateBomNotify(localStorage.getItem("bomTotal"), localStorage.getItem("bomNotifies"))
            }
        }
    })
}

function UpdateBomNotify(totalUnread, notifies) {
    var notify = $("#notifications_bom");
    $("#notifications_bom").empty();
    notifies = JSON.parse(notifies);
    notifies.forEach(function (value, index) {
        var string = `
            <div class="notification ${value.Status != true ? 'status-false' : ''} bom" style="cursor: pointer" data-id="${value.Id}" data-lsxid = "${value.ID_LSX}" data-dimension = "${value.Dimension_Set_ID}" data-machinestatus = "${value.Trang_thai_May}">
                <div class="notification mb-2">
                    <div class="notification-link rounded d-flex align-items-center">
                        <div class="symbol symbol-50 mr-3">
                            <div class="symbol-label">
                                <i class="flaticon-bell text-danger icon-lg"></i>
                            </div>
                        </div>
                        <div class="notification-text d-flex align-items-center">
                            <div class="font-weight-normal text-dark-75 text-hover-primary font-size-lg mb-1">
                                Hàng hóa mã <b>${value.ID_Item}</b> thiếu <span class="text-danger">${value.Qty_Actual.toFixed(1) - value.Qty_Miss.toFixed(1)}</span> mã hàng <span class="text-warning">${value.ID_NVL }</span> để tiến hành sản xuất
                            </div>
                        </div>
                        ${value.Status != true ? `<button class="delete-bom-btn delete-noti-btn" data-id="${value.Id}">X</button>` : ''}
                    </div>
                </div>
            </div>
        `;
        $("#notifications_bom").append(string);
        $("span[name='numNotiBom']").text(totalUnread);
    })


    $(".bom").on("click", function () {
        var id = ($(this).data("id"));
        var LSXID = $(this).data("lsxid");
        var Dimension = $(this).data("dimension");
        var MachineStatus = $(this).data("machinestatus");

        var notifies = JSON.parse(localStorage.getItem("bomNotifies"));
        var totalBom = localStorage.getItem("bomTotal");
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0 && getRightNoti[0].Status == true) {
            $.ajax({
                url: "/Home/ClickBomNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        getRightNoti[0].Status = false;
                        $("span[name='numNotiBom']").text(Number(totalBom) - 1);
                        localStorage.setItem("bomNotifies", JSON.stringify(notifies));
                        localStorage.setItem("bomTotal", Number(totalBom) - 1);
                        UpdateBomNotify(localStorage.getItem("bomTotal"), localStorage.getItem("bomNotifies"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }

        localStorage.setItem("notiLSX", LSXID);
        localStorage.setItem("notiDimension", Dimension);
        localStorage.setItem("notiMachineStatus", MachineStatus);

        setTimeout(() => {
            window.location.href = "/ProductionSchedule/Index";
        }, 500)
    })

    // Gán sự kiện xóa cho nút "X"
    $(".delete-bom-btn").on("click", function (e) {
        e.stopPropagation(); // Ngừng sự kiện click trên phần tử bom
        var id = $(this).data("id");
        var notifies = JSON.parse(localStorage.getItem("bomNotifies"));
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0) {
            $.ajax({
                url: "/Home/DeleteBomNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        // Xóa thông báo khỏi danh sách
                        notifies = notifies.filter(n => n.Id !== id);
                        localStorage.setItem("bomNotifies", JSON.stringify(notifies));
                        UpdateBomNotify(localStorage.getItem("bomTotal"), localStorage.getItem("bomNotifies"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }
    });

    UpdateTotalNoti()
}

function GetLSXNoti() {
    $.ajax({
        url: "/Home/GetLSXNotify",
        type: "GET",
        success: function (response) {

            //Thông báo LSX chưa đủ điều kiện
            localStorage.setItem("listNoLSX", JSON.stringify(response.getListLSX));
            localStorage.setItem("countNoLSX", response.countLSX);
            UpdateLSXNo(localStorage.getItem("countNoLSX"), localStorage.getItem("listNoLSX"))

            //Thông báo LSX thay đổi trạng thái
            localStorage.setItem("listChangeLSX", JSON.stringify(response.getListLSXChange));
            localStorage.setItem("countChangeLSX", response.countLSXChange);

            UpdateLSXChange(localStorage.getItem("countChangeLSX"), localStorage.getItem("listChangeLSX"))
        },
        error: function (xhr, status, err) {

        }
    })
    
}

//Cập nhật thông báo lệnh sản xuất chưa đủ điều kiện lên layout thông báo
function UpdateLSXNo(totalUnread, notifies) {
    if (notifies === "undefined") {
        return;
    };
    $("#notifications_LSX_no").empty();
    notifies = JSON.parse(notifies);
    notifies.forEach(function (value, index) {
        var string = `
            <div class="notification ${value.Status != true ? 'status-false' : ''} LSXNo" style="cursor: pointer" data-id="${value.Id}" data-lsxid = "${value.ID_LSX}" data-dimension="${value.Dimension_Set_ID}" data-producer="${value.Producer}" data-qc="${value.QC}">
                <div class="notification mb-2">
                    <div class="notification-link rounded d-flex align-items-center">
                        <div class="symbol symbol-50 mr-3">
                            <div class="symbol-label">
                                <i class="flaticon-bell text-danger icon-lg"></i>
                            </div>
                        </div>
                        <div class="notification-text d-flex align-items-center">
                            <div class="font-weight-normal text-dark-75 text-hover-primary font-size-lg mb-1">
                                ${value.Message}
                            </div>
                        </div>
                        ${value.Status != true ? `<button class="delete-LSX-no-btn delete-noti-btn" data-id="${value.Id}">X</button>` : ''}
                    </div>
                </div>
            </div>
        `;
        $("#notifications_LSX_no").append(string);
        $("span[name='numNotiLSXNo']").text(totalUnread);
    })

    //Click vào thông báo lênh sản xuất chưa đủ điều kiện
    $(".LSXNo").on("click", function () {
        var id = ($(this).data("id"));
        var LSXID = $(this).data("lsxid");
        var Dimension = $(this).data("dimension");
        var QC = $(this).data("qc");
        var Producer = $(this).data("producer");


        var notifies = JSON.parse(localStorage.getItem("listNoLSX"));
        var totalLSXNo = localStorage.getItem("countNoLSX");
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0 && getRightNoti[0].Status == true) {
            $.ajax({
                url: "/Home/ClickLSXNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        getRightNoti[0].Status = false;
                        $("span[name='numNotiLSXNo']").text(Number(totalLSXNo) - 1);
                        localStorage.setItem("listNoLSX", JSON.stringify(notifies));
                        localStorage.setItem("countNoLSX", Number(totalLSXNo) - 1);
                        UpdateLSXNo(localStorage.getItem("countNoLSX"), localStorage.getItem("listNoLSX"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }

        localStorage.setItem("LSX_ID", LSXID);
        localStorage.setItem("LSX_Dimension", Dimension);
        localStorage.setItem("QC", QC);
        localStorage.setItem("Producer", Producer);

        //localStorage.setItem("notiMachineStatus", MachineStatus);

        setTimeout(() => {
            window.location.href = "/OnProgressPO/Index";
        }, 500)
    })

    // Gán sự kiện xóa cho nút "X"
    $(".delete-LSX-no-btn").on("click", function (e) {
        e.stopPropagation(); // Ngừng sự kiện click trên phần tử bom
        var id = $(this).data("id");
        var notifies = JSON.parse(localStorage.getItem("listNoLSX"));
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0) {
            $.ajax({
                url: "/Home/DeleteLSXNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        // Xóa thông báo khỏi danh sách
                        notifies = notifies.filter(n => n.Id !== id);
                        localStorage.setItem("listNoLSX", JSON.stringify(notifies));
                        UpdateBomNotify(localStorage.getItem("countNoLSX"), localStorage.getItem("listNoLSX"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }
    });

    UpdateTotalNoti()
}

function UpdateLSXChange(totalUnread, notifies) {
    if (notifies === "undefined") {
        return;
    }
    $("#notifications_LSX_change").empty();
    notifies = JSON.parse(notifies);
    notifies.forEach(function (value, index) {
        var string = `
            <div class="notification ${value.Status != true ? 'status-false' : ''} LSXChange" style="cursor: pointer" data-id="${value.Id}" data-lsxid = "${value.ID_LSX}" data-dimension="${value.Dimension_Set_ID}" data-producer="${value.Producer}" data-qc="${value.QC}">
                <div class="notification mb-2">
                    <div class="notification-link rounded d-flex align-items-center">
                        <div class="symbol symbol-50 mr-3">
                            <div class="symbol-label">
                                <i class="flaticon-bell text-danger icon-lg"></i>
                            </div>
                        </div>
                        <div class="notification-text d-flex align-items-center">
                            <div class="font-weight-normal text-dark-75 text-hover-primary font-size-lg mb-1">
                                ${value.Message}
                            </div>
                        </div>
                        ${value.Status != true ? `<button class="delete-LSX-change-btn delete-noti-btn" data-id="${value.Id}">X</button>` : ''}
                    </div>
                </div>
            </div>
        `;
        $("#notifications_LSX_change").append(string);

    })
    $("span[name='numNotiLSXChange']").text(totalUnread);


    $(".LSXChange").on("click", function () {
        var id = ($(this).data("id"));
        var LSXID = $(this).data("lsxid");
        var Dimension = $(this).data("dimension");
        var QC = $(this).data("qc");
        var Producer = $(this).data("producer");
        //var MachineStatus = $(this).data("machinestatus");

        var notifies = JSON.parse(localStorage.getItem("listChangeLSX"));
        var totalBom = localStorage.getItem("countChangeLSX");
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0 && getRightNoti[0].Status == true) {
            $.ajax({
                url: "/Home/ClickLSXChangeNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        getRightNoti[0].Status = false;
                        $("span[name='numNotiLSXChange']").text(Number(totalBom) - 1);
                        localStorage.setItem("listChangeLSX", JSON.stringify(notifies));
                        localStorage.setItem("countChangeLSX", Number(totalBom) - 1);
                        UpdateBomNotify(localStorage.getItem("countChangeLSX"), localStorage.getItem("listChangeLSX"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }

        localStorage.setItem("LSX_ID", LSXID);
        localStorage.setItem("LSX_Dimension", Dimension);
        localStorage.setItem("QC", QC);
        localStorage.setItem("Producer", Producer);
        //localStorage.setItem("notiMachineStatus", MachineStatus);

        setTimeout(() => {
            window.location.href = "/OnProgressPO/Index";
        }, 500)
    })

    // Gán sự kiện xóa cho nút "X"
    $(".delete-LSX-change-btn").on("click", function (e) {
        e.stopPropagation(); // Ngừng sự kiện click trên phần tử bom
        var id = $(this).data("id");
        var notifies = JSON.parse(localStorage.getItem("listChangeLSX"));
        var getRightNoti = notifies.filter(n => n.Id === id);
        if (getRightNoti.length > 0) {
            $.ajax({
                url: "/Home/DeleteLSXChangeNoti",
                type: "POST",
                data: { id },
                success: function (response) {
                    if (response.code == 200) {
                        // Xóa thông báo khỏi danh sách
                        notifies = notifies.filter(n => n.Id !== id);
                        localStorage.setItem("listChangeLSX", JSON.stringify(notifies));
                        UpdateBomNotify(localStorage.getItem("countChangeLSX"), localStorage.getItem("listChangeLSX"))
                    }
                },
                error: function (err) {
                    toastr.error(err)
                }
            })
        }
    });

    UpdateTotalNoti()
}


$("div[name='openNotiDialog']").on("click", function () {
    if ($("#kt_quick_panel").hasClass('custom-right-noti')) {
        $("#kt_quick_panel").removeClass('custom-right-noti');
    }
})

$(document).on("click", ".offcanvas-overlay", function () {
    if (!$("#kt_quick_panel").hasClass('custom-right-noti')) {
        $("#kt_quick_panel").addClass('custom-right-noti');
    }
})

