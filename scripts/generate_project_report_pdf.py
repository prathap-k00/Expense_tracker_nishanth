from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "FinanceOS_Project_Report_Chapter1.pdf"


def build_styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="ReportTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            alignment=TA_CENTER,
            spaceAfter=12,
        )
    )
    styles.add(
        ParagraphStyle(
            name="SectionTitle",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=16,
            textColor=colors.HexColor("#1f3c88"),
            spaceBefore=10,
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="BodyJustify",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=10.5,
            leading=15,
            alignment=TA_JUSTIFY,
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="SmallCenter",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=10,
            leading=13,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#444444"),
        )
    )
    return styles


def p(text, style):
    return Paragraph(text, style)


def build_pdf():
    styles = build_styles()
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=1.8 * cm,
        leftMargin=1.8 * cm,
        topMargin=1.6 * cm,
        bottomMargin=1.6 * cm,
    )

    story = []
    story.append(p("FinanceOS Project Report", styles["ReportTitle"]))
    story.append(p("Chapter 1: Introduction", styles["Heading1"]))
    story.append(
        p(
            "This document summarizes the first chapter details for the FinanceOS project based on the current codebase and implemented features.",
            styles["SmallCenter"],
        )
    )
    story.append(Spacer(1, 0.5 * cm))

    toc_rows = [
        ["1", "Introduction"],
        ["i)", "Introduction of the System"],
        ["a)", "Project Title"],
        ["b)", "Category"],
        ["ii)", "Importance of the system"],
        ["iii)", "Methodology of system"],
        ["iv)", "Objectives of the System"],
        ["v)", "Structure of the system"],
        ["vi)", "System architecture"],
        ["vii)", "Software/Hardware used for the developments"],
    ]
    toc = Table([["Section No", "Title"]] + toc_rows, colWidths=[3 * cm, 12.7 * cm])
    toc.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d9e6f2")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.black),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.whitesmoke, colors.HexColor("#f8fbff")]),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("LEADING", (0, 0), (-1, -1), 12),
            ]
        )
    )
    story.append(toc)
    story.append(Spacer(1, 0.6 * cm))

    sections = [
        (
            "i) Introduction of the System",
            "FinanceOS is a full-stack personal finance management platform designed to help users manage their day-to-day financial activities in one unified workspace. The system supports expense tracking, income recording, monthly budget planning, AI-assisted finance queries, dashboard analytics, and a dedicated admin console for monitoring users and platform activity. It is organized as a monorepo with a Flask REST API, a React customer-facing application, and a separate React admin interface.",
        ),
        (
            "a) Project Title",
            "Project Title: <b>FinanceOS - AI Personal Finance Platform</b>",
        ),
        (
            "b) Category",
            "Category: <b>Full-Stack Web Application / Personal Finance Management System</b>. The project also fits within the broader categories of financial technology, analytics dashboard systems, and AI-assisted productivity applications.",
        ),
        (
            "ii) Importance of the system",
            "The system is important because personal finance information is often scattered across notes, payment apps, spreadsheets, and memory. FinanceOS centralizes this information and provides meaningful summaries that help users understand income, expenses, savings, and budget performance. It also improves decision-making by combining data entry, analytics, and conversational AI support inside one application. This makes the platform useful for students, employees, freelancers, and households that want stronger financial visibility and planning.",
        ),
        (
            "iii) Methodology of system",
            "The system follows an iterative development methodology. The backend is implemented using Flask and SQLAlchemy for modular API design and data persistence. The frontend is built with React and Vite for responsive user interaction and dashboard rendering. Features are organized by domain such as expenses, income, budgets, chatbot, settings, and admin operations. Development is carried out incrementally by implementing core modules first, then refining usability, account management, CSV portability, dashboard behavior, and route stability.",
        ),
        (
            "iv) Objectives of the System",
            "The main objectives of FinanceOS are to record and manage expenses and income, allow users to create and monitor monthly budgets, present financial trends through dashboard analytics, support account settings and data portability, and provide AI-assisted interaction for financial guidance and command-based actions. A further objective is to maintain a clean separation between customer-facing workflows and administrative monitoring tools.",
        ),
        (
            "v) Structure of the system",
            "The project is structured into three major application layers. The <b>backend</b> contains Flask routes, configuration, models, and services. The <b>frontend</b> contains customer-facing pages such as dashboard, expenses, income, budgets, chat, and settings. The <b>frontend-admin</b> contains administrative pages for dashboard monitoring and user management. Supporting project files include Docker configuration, environment templates, and project documentation.",
        ),
        (
            "vi) System architecture",
            "FinanceOS uses a client-server architecture. The React frontend communicates with the Flask backend through REST APIs. The backend handles authentication, business logic, and database operations. SQLite is used by default during development, with PostgreSQL-compatible configuration supported through environment variables. The chatbot layer can call a locally configured Ollama model for AI responses. An admin frontend communicates with protected backend endpoints for user and platform management.",
        ),
        (
            "vii) Software/Hardware used for the developments",
            "The main software technologies used are Python, Flask, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-Migrate, React, Vite, Axios, Tailwind CSS, Recharts, Zustand, Docker Compose, Redis scaffolding, and Ollama integration support. Development can be carried out on a standard laptop or desktop computer with a modern processor, at least 8 GB RAM, stable local storage, and an internet/browser environment for web testing. The project is designed to run on common developer systems using Windows, Linux, or macOS toolchains.",
        ),
    ]

    for title, body in sections:
        story.append(p(title, styles["SectionTitle"]))
        story.append(p(body, styles["BodyJustify"]))

    story.append(Spacer(1, 0.4 * cm))
    story.append(p("System Structure Summary", styles["SectionTitle"]))

    structure = Table(
        [
            ["Layer", "Purpose"],
            ["Frontend", "User dashboard, expenses, income, budgets, chatbot, settings"],
            ["Backend API", "Authentication, CRUD operations, analytics, CSV import/export, AI endpoints"],
            ["Database", "Persistent storage for users, expenses, income, budgets, chat messages, notifications"],
            ["Admin Frontend", "Administrative dashboard and user management"],
        ],
        colWidths=[4.2 * cm, 11.5 * cm],
    )
    structure.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#d9e6f2")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f7f7")]),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("LEADING", (0, 0), (-1, -1), 12),
            ]
        )
    )
    story.append(structure)

    doc.build(story)


if __name__ == "__main__":
    build_pdf()
    print(OUTPUT)
