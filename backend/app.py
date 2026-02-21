from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
import uvicorn

app = FastAPI(
    title="Fullstack Web Boilerplate",
    description="Production-ready fullstack app with React + FastAPI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- In-memory DB (replace with SQLAlchemy + PostgreSQL) ---
users_db: dict = {}
posts_db: list = []
post_counter = {"id": 0}

# --- Models ---
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    created_at: datetime

class PostCreate(BaseModel):
    title: str
    content: str
    author_email: str

class PostOut(BaseModel):
    id: int
    title: str
    content: str
    author: str
    created_at: datetime
    likes: int = 0

# --- Routes ---
@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "app": "Fullstack Boilerplate", "version": "1.0.0"}

@app.post("/api/users", response_model=UserOut, tags=["Users"])
async def register(user: UserCreate):
    if user.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = f"u_{len(users_db) + 1}"
    users_db[user.email] = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "created_at": datetime.utcnow()
    }
    return users_db[user.email]

@app.get("/api/users", response_model=List[UserOut], tags=["Users"])
async def list_users():
    return list(users_db.values())

@app.get("/api/users/{email}", response_model=UserOut, tags=["Users"])
async def get_user(email: str):
    if email not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    return users_db[email]

@app.post("/api/posts", response_model=PostOut, tags=["Posts"])
async def create_post(post: PostCreate):
    if post.author_email not in users_db:
        raise HTTPException(status_code=404, detail="Author not found")
    post_counter["id"] += 1
    new_post = {
        "id": post_counter["id"],
        "title": post.title,
        "content": post.content,
        "author": users_db[post.author_email]["name"],
        "created_at": datetime.utcnow(),
        "likes": 0
    }
    posts_db.append(new_post)
    return new_post

@app.get("/api/posts", response_model=List[PostOut], tags=["Posts"])
async def list_posts(skip: int = 0, limit: int = 10):
    return posts_db[skip: skip + limit]

@app.post("/api/posts/{post_id}/like", tags=["Posts"])
async def like_post(post_id: int):
    for post in posts_db:
        if post["id"] == post_id:
            post["likes"] += 1
            return {"likes": post["likes"]}
    raise HTTPException(status_code=404, detail="Post not found")

@app.delete("/api/posts/{post_id}", tags=["Posts"])
async def delete_post(post_id: int):
    global posts_db
    original_len = len(posts_db)
    posts_db = [p for p in posts_db if p["id"] != post_id]
    if len(posts_db) == original_len:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"deleted": post_id}

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
