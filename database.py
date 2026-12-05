import sqlite3
connection = sqlite3.connect("expenses.db")
cursor = connection.cursor()
cursor.execute("""
    CREATE TABLE IF NOT EXISTS expenses(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        date NOT NULL
        )
""")
connection.commit()
connection.close()

def add_expense_db(amount,category,description,date):
    connection = sqlite3.connect("expenses.db")
    cursor = connection.cursor()
    cursor.execute("""
    INSERT INTO expenses (amount,category,description,date)
    VALUES (?,?,?,?)
    """,(amount,category,description,date))
    connection.commit()
    connection.close()

    print("yay! Expense saved to database!!")


def display_expenses_db():
    connection = sqlite3.connect("expenses.db")
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM expenses")

    records = cursor.fetchall()
    for record in records:
        print(record)
    connection.close()


def update_expense_db(expense_id,new_amount,new_category,new_description):
    connection = sqlite3.connect("expenses.db")
    cursor = connection.cursor()
    cursor.execute("""
    UPDATE expenses
    SET amount = ?, category = ?, description = ?
    WHERE id = ?
    """,(new_amount,new_category,new_description,expense_id,))
    connection.commit()
    connection.close()

def delete_expense_db(expense_id):
    connection = sqlite3.connect("expenses.db")
    cursor = connection.cursor()
    cursor.execute("""
    DELETE FROM expenses
    WHERE id = ?
    """,(expense_id,))
    connection.commit()
    deleted = cursor.rowcount > 0
    connection.close()
    return deleted

def get_all_expenses():
    connection =  sqlite3.connect("expenses.db")
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM expenses")

    records = cursor.fetchall()
    connection.close()
    expenses=[]
    for record in records:
        expense={
            "id":record[0],
            "amount":record[1],
            "category":record[2],
            "description":record[3],
            "date":record[4]
        }
        expenses.append(expense)
    return expenses
