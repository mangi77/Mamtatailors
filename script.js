
// GET SAVED ORDERS

let orders = JSON.parse(
    localStorage.getItem("tailorOrders") || "[]"
);


// SAVE ORDERS

function saveOrders() {
    localStorage.setItem(
        "tailorOrders",
        JSON.stringify(orders)
    );
}


// PAGE NAVIGATION

function showPage(pageId, element) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    document.querySelectorAll(".sidebar a").forEach(link => {
        link.classList.remove("active");
    });

    if (element) {
        element.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        orders: "Orders",
        "add-order": "New Order",
        customers: "Customers",
        measurements: "Measurements",
        payments: "Payments"
    };

    document.getElementById("page-title").textContent =
        titles[pageId] || "Dashboard";

    if (pageId === "dashboard") updateDashboard();
    if (pageId === "orders") renderOrders();
    if (pageId === "customers") renderCustomers();
    if (pageId === "payments") renderPayments();
}


// ADD NEW ORDER

document.getElementById("orderForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const price = Number(
            document.getElementById("price").value
        );

        const advance = Number(
            document.getElementById("advance").value
        );

        if (advance > price) {
            alert("Advance cannot be greater than total price.");
            return;
        }

        const order = {

            id: "ORD-" + Date.now(),

            customer: document.getElementById("customerName").value,

            phone: document.getElementById("phone").value,

            garment: document.getElementById("garment").value,

            price: price,

            advance: advance,

            balance: price - advance,

            delivery: document.getElementById("deliveryDate").value,

            status: "Pending"

        };

        orders.push(order);

        saveOrders();

        this.reset();

        alert("Order saved successfully!");

        showPage("orders");

    }
);


// DISPLAY ORDERS

function renderOrders() {

    const list = document.getElementById("orderList");

    const search = document.getElementById("searchOrder")
        .value.toLowerCase();

    list.innerHTML = "";

    orders
        .filter(order =>
            order.customer.toLowerCase().includes(search) ||
            order.id.toLowerCase().includes(search)
        )
        .forEach(order => {

            list.innerHTML += `
                <tr>
                    <td>${order.id}</td>
                    <td>${escapeHTML(order.customer)}</td>
                    <td>${escapeHTML(order.phone)}</td>
                    <td>${escapeHTML(order.garment)}</td>
                    <td>₹${order.price}</td>
                    <td>₹${order.balance}</td>
                    <td>${order.delivery}</td>
                    <td>
                        <span class="status">
                            ${order.status}
                        </span>
                    </td>
                </tr>
            `;

        });
}


// BASIC HTML ESCAPING FOR CUSTOMER INPUT

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// DASHBOARD STATISTICS

function updateDashboard() {

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(o => o.status === "Pending").length;

    document.getElementById("completedOrders").textContent =
        orders.filter(o => o.status === "Completed").length;

    const balance = orders.reduce(
        (total, order) => total + order.balance,
        0
    );

    document.getElementById("totalBalance").textContent =
        "₹" + balance;

    const recent = document.getElementById("recentOrders");

    recent.innerHTML = "";

    orders.slice(-5).reverse().forEach(order => {

        recent.innerHTML += `
            <tr>
                <td>${order.id}</td>
                <td>${escapeHTML(order.customer)}</td>
                <td>${escapeHTML(order.garment)}</td>
                <td>${order.delivery}</td>
                <td>${order.status}</td>
            </tr>
        `;

    });

}


// CUSTOMER LIST

function renderCustomers() {

    const list = document.getElementById("customerList");

    const customers = [
        ...new Map(
            orders.map(order => [order.phone, order])
        ).values()
    ];

    list.innerHTML = `
        <div class="table-wrap">
            <table>
                <tr>
                    <th>Customer Name</th>
                    <th>Phone</th>
                </tr>
                ${customers.map(customer => `
                    <tr>
                        <td>${escapeHTML(customer.customer)}</td>
                        <td>${escapeHTML(customer.phone)}</td>
                    </tr>
                `).join("")}
            </table>
        </div>
    `;

}


// PAYMENT LIST

function renderPayments() {

    const list = document.getElementById("paymentList");

    list.innerHTML = `
        <div class="table-wrap">
            <table>
                <tr>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Balance</th>
                </tr>
                ${orders.map(order => `
                    <tr>
                        <td>${escapeHTML(order.customer)}</td>
                        <td>₹${order.price}</td>
                        <td>₹${order.advance}</td>
                        <td>₹${order.balance}</td>
                    </tr>
                `).join("")}
            </table>
        </div>
    `;

}


// INITIALIZE DASHBOARD

updateDashboard();
