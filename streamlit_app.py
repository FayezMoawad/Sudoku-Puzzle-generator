
import streamlit as st
import os

st.set_page_config(layout="wide", page_title="Sudoku Generator")

def load_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()

def main():
    # Read the main HTML file
    index_html = load_file("index.html")
    style_css = load_file("style.css")
    sudoku_js = load_file("sudoku.js")
    script_js = load_file("script.js")

    # Inject CSS
    # We replace the link tag with the actual CSS content
    index_html = index_html.replace(
        '<link rel="stylesheet" href="style.css">',
        f"<style>{style_css}</style>"
    )

    # Inject JS
    # We replace the script tags with the actual JS content
    # Order matters: sudoku.js defines classes used by script.js
    index_html = index_html.replace(
        '<script src="sudoku.js"></script>',
        f"<script>{sudoku_js}</script>"
    )
    index_html = index_html.replace(
        '<script src="script.js"></script>',
        f"<script>{script_js}</script>"
    )

    # Render HTML in Streamlit
    st.components.v1.html(index_html, height=850, scrolling=True)

if __name__ == "__main__":
    main()
