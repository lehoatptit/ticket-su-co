FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt "gunicorn==27.0.1"
COPY . .
ENV DATA_DIR=/data
VOLUME /data
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:5000/healthz')"
CMD ["gunicorn", "--preload", "-b", "0.0.0.0:5000", "-w", "2", "--threads", "4", "--access-logfile", "-", "--no-control-socket", "app:app"]
