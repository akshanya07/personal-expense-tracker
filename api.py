from fastapi import FastAPI  
from database import (
    get_all_expenses,
    add_expense_db,
    update_expense_db,
    delete_expense_db
)
from pydantic import BaseModel, Field
from datetime import datetime
from fastapi.staticfiles import StaticFiles

app = FastAPI()


class ExpenseCreate(BaseModel):
    amount: float = Field(gt=0)
    category:str
    description: str


@app.get("/expenses")
def view_expenses():
    expenses=get_all_expenses()
    return expenses

@app.post("/expenses")
def create_expense(expense: ExpenseCreate):
    date = datetime.now().strftime("%Y-%m-%d")
    add_expense_db(
        expense.amount,
        expense.category,
        expense.description,
        date
    )
    return {"message":"Expense added successfully"}

@app.put("/expenses/{expense_id}")
def update_expense(expense_id: int, expense: ExpenseCreate):
    update_expense_db(
        expense_id,
        expense.amount,
        expense.category,
        expense.description,
    )
    return {"message": "Expense updated successfully"}

@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int):
    result = delete_expense_db(expense_id)

    if result:
        return {"message" : "Expense deleted successfully"}

    return {"message" : "Expense not found"}

app.mount(
    "/",
    StaticFiles(directory="frontend", html=True),
    name="frontend"
)