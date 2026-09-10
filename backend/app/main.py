from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
    title="Bhoome API",
    description="Synthetic Hackathon Demo API. Not a legal land record.",
    version="1.0.0",
)

# CORS configuration
origins = [
    "http://localhost:5173", # Frontend dev server
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from .routers import auth, parcels, workflows, admin, gis, departments, applications

app.include_router(auth.router, prefix="/api/v1")
app.include_router(parcels.router, prefix="/api/v1")
app.include_router(workflows.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(gis.router, prefix="/api/v1")
app.include_router(departments.router, prefix="/api/v1")
app.include_router(departments.router, prefix="/api")
app.include_router(applications.router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "Bhoome API is running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

