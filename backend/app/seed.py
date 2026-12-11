from sqlalchemy import select
from app.db.session import Base, engine, SessionLocal
from app.models.catalog import Category, Project, Challenge, Stage, Resource

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalar(select(Category).limit(1)):
            print("Database already contains data; skipping seed.")
            return
        categories = [
            Category(name="Networking", slug="networking"),
            Category(name="Operating Systems", slug="operating-systems"),
            Category(name="Programming Languages", slug="programming-languages"),
        ]
        db.add_all(categories)
        db.flush()
        projects = [
            Project(title="Build a TCP Server", slug="tcp-server", summary="Build a TCP server from scratch and understand client-server communication.", description="Implement a small TCP server in C++ through progressive stages.", difficulty="beginner", language="C++", category_id=categories[0].id, is_published=True),
            Project(title="Build a Shell", slug="build-a-shell", summary="Create a command-line shell and learn how processes and commands work.", description="Build a minimal Unix-like shell in C++.", difficulty="intermediate", language="C++", category_id=categories[1].id, is_published=True),
            Project(title="Build an Interpreter", slug="build-an-interpreter", summary="Build a small interpreter and explore how programming languages execute.", description="Implement a minimal interpreter in C++.", difficulty="intermediate", language="C++", category_id=categories[2].id, is_published=True),
        ]
        db.add_all(projects)
        db.flush()
        tcp = Challenge(project_id=projects[0].id, title="TCP Server in C++", slug="tcp-server-cpp", description="A progressive implementation challenge for TCP fundamentals.", language="C++")
        shell = Challenge(project_id=projects[1].id, title="Shell in C++", slug="shell-cpp", description="A progressive shell implementation challenge.", language="C++")
        interpreter = Challenge(project_id=projects[2].id, title="Interpreter in C++", slug="interpreter-cpp", description="A progressive interpreter implementation challenge.", language="C++")
        db.add_all([tcp, shell, interpreter])
        db.flush()
        stages = [
            Stage(challenge_id=tcp.id, position=1, title="Bind to a port", slug="bind-to-a-port", instructions="Create a TCP socket and bind it to a local port.", difficulty="easy"),
            Stage(challenge_id=tcp.id, position=2, title="Accept a client connection", slug="accept-client", instructions="Listen for incoming connections and accept a client.", difficulty="easy"),
            Stage(challenge_id=tcp.id, position=3, title="Receive client data", slug="receive-data", instructions="Read bytes sent by a connected client.", difficulty="easy"),
            Stage(challenge_id=shell.id, position=1, title="Read a command", slug="read-command", instructions="Read a command line from standard input.", difficulty="easy"),
            Stage(challenge_id=interpreter.id, position=1, title="Tokenize an expression", slug="tokenize-expression", instructions="Convert a source expression into a sequence of tokens.", difficulty="easy"),
        ]
        db.add_all(stages)
        db.flush()
        db.add(Resource(stage_id=stages[0].id, title="Linux man-pages: socket", url="https://man7.org/linux/man-pages/man2/socket.2.html", resource_type="documentation"))
        db.commit()
        print("Seed data inserted.")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
