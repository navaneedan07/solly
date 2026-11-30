FROM node:22-alpine
RUN apk add --no-cache tesseract-ocr tesseract-ocr-data-eng yt-dlp
ENV SOLLY_LOCAL_LABELS=1
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --chown=node:node package.json server.mjs ./
COPY --chown=node:node src/ ./src/
COPY --chown=node:node public/ ./public/
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]

