from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from databse import SessionLocal, engine
import models

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --------------------
# Pydantic Schemas
# --------------------

class CompanyCreate(BaseModel):
    name: str
    location: str

class CompanyResponse(CompanyCreate):
    id: int

    class Config:
        orm_mode = True

# --------------------
# Routes
# --------------------

@app.get("/")
def root():
    return {"message": "welcome to webpage"}

# ✅ CREATE
@app.post("/companies", response_model=CompanyResponse)
def create_company(company: CompanyCreate, db: Session = Depends(get_db)):
    db_company = models.Company(
        name=company.name,
        location=company.location
    )
    db.add(db_company)
    db.commit()
    db.refresh(db_company)
    return db_company

# ✅ READ ALL
@app.get("/companies", response_model=list[CompanyResponse])
def get_companies(db: Session = Depends(get_db)):
    return db.query(models.Company).all()

# ✅ READ BY ID
@app.get("/companies/{company_id}", response_model=CompanyResponse)
def get_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

# ✅ UPDATE
@app.put("/companies/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: int,
    updated_company: CompanyCreate,
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    company.name = updated_company.name
    company.location = updated_company.location

    db.commit()
    db.refresh(company)
    return company

# ✅ DELETE
@app.delete("/companies/{company_id}")
def delete_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    db.delete(company)
    db.commit()
    return {"message": "Company deleted successfully"}
