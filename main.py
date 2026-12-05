from database import (
    add_expense_db,
    get_all_expenses,
    update_expense_db,
    delete_expense_db
)

from datetime import datetime
def display_expenses():
    expenses= get_all_expenses()
    if len(expenses)==0:
        print("No expense recorded.")
        return
    
    for expense in expenses:
        print("------------------------------")
        print("ID: ",expense["id"])
        print("Amount: ",expense["amount"])
        print("Category: ",expense["category"])
        print("Description: ",expense["description"])
        print("Date: ",expense["date"])

def add_expense():
    while True:
        try:
            amount = float(input("Enter amount: "))
            if amount > 0:
                break
            else:
                print("Amount must be positive.")
        except ValueError:
            print("Enter a valid number.")
    category = input("Enter category: ")
    description = input("Enter description: ")
    date = datetime.now().strftime("%Y-%m-%d")

    add_expense_db(amount,category,description,date)
    print("Expense added,yay!!")

def edit_expense():
    display_expenses()
    try:
        updateid = int(input("Enter the ID of the expense you want to edit: "))
    except ValueError:
        print("Invalid ID!!")
        return
    
    expenses = get_all_expenses()

    found_expense = None
    for expense in expenses:
        if expense["id"] == updateid:
            found_expense = expense
            break
    if found_expense:
        while True:
            print("Current amount: ",found_expense["amount"])
            amount_string=input("Enter new amount: ")
            if amount_string.strip() =="":
                break
            try:
                new_amount = float(amount_string)
                if new_amount > 0:
                    found_expense["amount"]=new_amount
                    break
                else:
                    print("Amount must be positive.")
            except ValueError:
                print("Enter a valid number.")
        print("Current category: ",found_expense["category"])
        new_category = input("Enter new category: ")
        if new_category.strip() != "":
            found_expense["category"]=new_category

        print("Current description: ",found_expense["description"])
        new_description = input("Enter description: ")
        if new_description.strip() != "":
            found_expense["description"]=new_description        

        update_expense_db(updateid,found_expense["amount"],found_expense["category"],found_expense["description"])
        print("Expense updated successfully,yay!!")
    else:
        print("Expense ID not found.")

def delete_expense():
    
    display_expenses()
    try:
        delid = int(input("Enter the ID of the expense you want to delete: "))
    except ValueError:
        print("Invalid ID!!")
        return

    deleted = delete_expense_db(delid)

    if deleted:
        print("Expense deleted successfully.")
    else:
        print("Expense ID not found.")

while True:
    print("\n------ EXPENSE TRACKER ------")
    print("1. Add Expense")
    print("2. Display Expenses")
    print("3. Edit Expense")
    print("4. Delete Expense")
    print("5. Exit")

    choice = input("Enter your choice: ")

    if choice == "1":
        add_expense()
    elif choice == "2":
        display_expenses()
    elif choice == "3":
        edit_expense()
    elif choice == "4":
        delete_expense()
    elif choice == "5":
        print("Goodbye!")
        break
    else:
        print("Invalid choice!")