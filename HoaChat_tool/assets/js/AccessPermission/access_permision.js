var to = false
var treeLoaded = false

MappingDepartment();

$('#kt_tree_3').on('ready.jstree', function () {
    treeLoaded = true;
});

$('#searchDepartment').keyup(function () {
    if (to) { clearTimeout(to); }
    to = setTimeout(function () {
        var v = $('#searchDepartment').val();
        $('#kt_tree_3').jstree(true).search(v.toUpperCase());
    }, 250);
});

// Handle selection change
$('#kt_tree_3').on('changed.jstree', function (e, data) {
    if (!treeLoaded) return; // Only after tree is loaded
    if (!data.event) return; // Only user-triggered events

    var node = data.node;
    var isSelected = (data.action === 'select_node') ? true : false;

    if (node.original.roleId) {
        // It's a role node, get its parent node (which is a department)
        var parentNode = data.instance.get_node(node.parent);

        UpdateDepartmentStatus(parentNode.original.departmentId, node.original.roleId, isSelected)
    } else if (node.original.departmentId) {
        // It's a department node
        UpdateDepartmentStatus(node.original.departmentId, -1, isSelected)
    }
});


function UpdateDepartmentStatus(departmentId, roleId, isSelected) {
    var params = new URLSearchParams();
    params.append('departmentId', departmentId);
    params.append('roleId', roleId);
    params.append('status', isSelected);

    fetch('/accesspermission/UpdatePermissionStatus', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
    })
        .then(response => response.json())
        .then(data => {
            if (data.code == 500)
                Swal.fire({
                    text: data.message,
                    icon: "error",
                    buttonsStyling: true,
                    confirmButtonText: "Ok, got it!",
                    customClass: {
                        confirmButton: "btn font-weight-bold btn-primary"
                    }
                })
            else {
                toastr.success(data.message)
            }
        })
        .catch(error => console.error("Error:", error));
}

function MappingDepartment() {
    fetch('/accesspermission/UpdateAccessPermission', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
    })
        .then(response => response.json())
        .then(data => {
            if (data.code == 500)
                Swal.fire({
                    text: data.message,
                    icon: "error",
                    buttonsStyling: true,
                    confirmButtonText: "Ok, got it!",
                    customClass: {
                        confirmButton: "btn font-weight-bold btn-primary"
                    }
                })
            else {
                initTree();
            }
        })
        .catch(error => console.error("Error:", error));
}

function initTree() {
    var treeLoaded = false;

    $('#kt_tree_3').jstree({
        "core": {
            'check_callback': true,
            "themes": {
                "responsive": false
            },
            "check_callback": true,
            "data": function (node, callback) {
                $.ajax({
                    url: '/accesspermission/PermissionCollection',
                    type: 'GET',
                    dataType: 'json',
                    success: function (data) {
                        if (data.code == 200) {
                            var menuNodes = [];
                            data.departments.forEach(function (menu) {
                                var menuNode = {
                                    "text": menu.departmentName,
                                    "icon": "fa flaticon-users-1 text-success",
                                    "departmentId": menu.departmentId,
                                    "children": []
                                };
                                menu.roles.forEach(function (child) {
                                    menuNode.children.push({
                                        "text": child.roleDes,
                                        "icon": "fa flaticon2-user text-warning",
                                        "roleId": child.roleId,
                                        "state": {
                                            "selected": child.status,
                                        },
                                    });
                                });
                                menuNodes.push(menuNode);
                            });
                            callback(menuNodes);
                        } else {
                            console.error('Failed to retrieve menu data');
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error('Error retrieving menu data:', error);
                    }
                });
            }
        },
        "plugins": ["dnd", "state", "types", "checkbox", "search"],
        "checkbox": {
            "keep_selected_style": false,
        },
    });
}