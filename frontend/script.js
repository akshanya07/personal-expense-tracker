const API_URL = "http://127.0.0.1:8000";

async function loadexpenses() {
    try{
        const response = await fetch(`${API_URL}/expenses`);
        const expenses = await response.json();
        allExpenses=expenses;
        updateCategoryFilter(allExpenses);
        updateDashboard(allExpenses);
        // displayexpenses(expenses);
        // updateSummary(expenses);
        // updateChart(expenses);
    }catch(error){
        console.error("Error loading expenses: ",error);
    }
}

function displayexpenses(expenses){
    const expenselist = document.getElementById("expense-list");
    expenselist.innerHTML = "";

    if (expenses.length === 0){
        expenselist.textContent = "No expenses recorded.";
        return
    }
    expenses.forEach(expense => {
        const expenseCard = document.createElement("div");
        expenseCard.className = "expense-item";
        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = expense.description;
        const category = document.createElement("p");
        category.textContent = expense.category;
        const date = document.createElement("small");
        date.textContent=expense.date;

        details.appendChild(title);
        details.appendChild(category);
        details.appendChild(date);

        const amount=document.createElement("h3");
        amount.textContent = `₹${expense.amount}`;

        const editbutton = document.createElement("button");
        editbutton.textContent = "Edit";

        editbutton.addEventListener("click",() => {
            editExpense(expense);
        });

        const deletebutton = document.createElement("button");
        deletebutton.textContent = "Delete";

        deletebutton.addEventListener("click",()=> {
            deleteExpense(expense.id);
        });

        const actions = document.createElement("div");
        actions.className="expense-actions";

        actions.appendChild(editbutton);
        actions.appendChild(deletebutton);

        expenseCard.appendChild(details);
        expenseCard.appendChild(amount);
        expenseCard.appendChild(actions);

        expenselist.appendChild(expenseCard);

    });
}



function editExpense(expense) {
    document.getElementById("edit-id").value = expense.id;
    document.getElementById("edit-amount").value =
        expense.amount;
    document.getElementById("edit-category").value =
        expense.category;
    document.getElementById("edit-description").value =
        expense.description;
    document.getElementById("edit-modal").style.display = "flex";
}
const editForm = document.getElementById("edit-form");
editForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const expenseId = document.getElementById("edit-id").value;
    const updatedExpense = {
        amount: Number(document.getElementById("edit-amount").value),
        category: document.getElementById("edit-category").value.trim(),
        description: document.getElementById("edit-description").value.trim()
    };
    if (
        updatedExpense.amount <= 0 ||
        !updatedExpense.category ||
        !updatedExpense.description
    ) {
        alert("Please enter valid expense details.");
        return;
    }
    try {
        const response = await fetch(
            `${API_URL}/expenses/${expenseId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedExpense)
            }
        );
        if (!response.ok) {
            throw new Error("Update failed");
        }
        alert("Expense updated successfully!");
        document.getElementById("edit-modal").style.display = "none";
        loadexpenses();
    } catch (error) {
        console.error(error);
        alert("Could not update expense.");
    }
});

document.getElementById("cancel-edit")
    .addEventListener("click", function() {
        document.getElementById("edit-modal").style.display = "none";
    });


async function deleteExpense(expenseId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );
    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/expenses/${expenseId}`,
            {
                method: "DELETE"
            }
        );
        if (!response.ok) {
            throw new Error("Delete failed");
        }
        alert("Expense deleted successfully!");

        loadexpenses();
    } catch (error) {
        console.error(error);
        alert("Could not delete expense.");
    }
}


const expenseForm = document.getElementById("expense-form")
expenseForm.addEventListener("submit",async function(event){
    event.preventDefault();

    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;

    const expenseData = {
        amount: amount,
        category: category,
        description: description
    };
    try {
        const response = await fetch(`${API_URL}/expenses`, {
            method: "POST",
            headers: {
                "Content-type":"application/json"
            },
            body: JSON.stringify(expenseData)
        });

        if(!response.ok){
            throw new Error("Failed to add expense");
        }
        const result = await response.json();
        alert(result.message);

        expenseForm.reset();
        loadexpenses();
    }catch(error){
        console.error("Error adding expense: ",error);
        alert("Could not add expense. Try again");
    }
});


function updateSummary(expenses) {
    let total = 0;
    expenses.forEach(expense => {
        total += Number(expense.amount);
    });

    let monthlyTotal = 0;

    const currentMonth = new Date().toISOString().slice(0, 7);

    expenses.forEach(expense => {
        if (expense.date.startsWith(currentMonth)) {
            monthlyTotal += Number(expense.amount);
        }
    });


    // Count transactions
    const transactionCount = expenses.length;
    // Display values on dashboard
    document.getElementById("total-spending").textContent =
        `₹${total.toFixed(2)}`;

    document.getElementById("monthly-spending").textContent =
        `₹${monthlyTotal.toFixed(2)}`;

    document.getElementById("total-transactions").textContent =
        transactionCount;

}


let expenseChart = null;
function updateChart(expenses) {
    const categoryTotals = {};
    // Calculate spending in each category
    expenses.forEach(expense => {
        const category = expense.category;
        if (categoryTotals[category] === undefined) {
            categoryTotals[category] = 0;
        }
        categoryTotals[category] += Number(expense.amount);
    });

    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);
    const ctx = document.getElementById("expenseChart");
    // Remove previous chart before creating a new one
    if (expenseChart !== null) {
        expenseChart.destroy();
    }
    expenseChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [{
                label: "Spending",
                data: amounts,
                backgroundColor: [
                    "#cc76ee",
                    "#ad61f4",
                    "#b5c0f7",
                    "#d081f3",
                    "#8454c3",
                    "#6902c9"
                ],
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

let allExpenses = [];


function filterExpenses() {
    const selectedMonth = document.getElementById("month-filter").value;
    const selectedCategory = document.getElementById("category-filter").value;
    let filteredExpenses = allExpenses;
    if (selectedMonth) {
        filteredExpenses = filteredExpenses.filter(expense =>
            expense.date.startsWith(selectedMonth)
        );
    }
    if (selectedCategory) {
        filteredExpenses = filteredExpenses.filter(expense =>
            expense.category === selectedCategory
        );
    }
    updateDashboard(filteredExpenses);
}
document.getElementById("category-filter").addEventListener("change", filterExpenses);
document.getElementById("month-filter").addEventListener("change", filterExpenses);


document.getElementById("clear-filter")
    .addEventListener("click", function() {
        document.getElementById("month-filter").value = "";
        document.getElementById("category-filter").value = "";
        filterExpenses();
        
    });


function updateDashboard(expenses) {
    displayexpenses(expenses);
    updateSummary(expenses);
    updateChart(expenses);
}
function updateCategoryFilter(expenses) {
    const categoryFilter = document.getElementById("category-filter");
    const selectedCategory = categoryFilter.value;
    const categories = [];
    expenses.forEach(expense => {
        if (!categories.includes(expense.category)) {
            categories.push(expense.category);
        }
    });
    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
    categoryFilter.value = selectedCategory;
}

loadexpenses();