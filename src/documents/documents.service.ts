import { Injectable } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
// import OpenAI from 'openai';
import { Ollama } from 'ollama';


@Injectable()
export class DocumentsService {
    // private openai: OpenAI;

    // constructor(
    //     private prisma: PrismaService,
    //     private config: ConfigService,
    // ) {
    //     // Initialize OpenAI client with API key from .env
    //     this.openai = new OpenAI({
    //         apiKey: this.config.get<string>('OPENAI_API_KEY'),
    //     });
    // }

    // // ─── Step 1: Generate embedding from text ───────────────────────
    // async generateEmbedding(text: string): Promise<number[]> {
    //     const response = await this.openai.embeddings.create({
    //         model: 'text-embedding-3-small', // outputs 1536 numbers
    //         input: text,
    //     });

    //     return response.data[0].embedding; // array of 1536 numbers
    // }

    // // ─── Step 2: Save document with embedding ───────────────────────
    // async createDocument(content: string) {
    //     // First generate the embedding
    //     const embedding = await this.generateEmbedding(content);

    //     // Convert array to pgvector format string: [0.1, 0.2, ...]
    //     const vectorString = `[${embedding.join(',')}]`;

    //     // Prisma doesn't support vector type natively
    //     // So we use $executeRaw for INSERT and $queryRaw for SELECT
    //     const result = await this.prisma.$queryRaw<any[]>`
    //   INSERT INTO "Document" (content, embedding, "createdAt")
    //   VALUES (${content}, ${vectorString}::vector, NOW())
    //   RETURNING id, content, "createdAt"
    // `;

    //     return result[0];
    // }

    // // ─── Step 3: Search similar documents ───────────────────────────
    // async searchDocuments(query: string, limit: number = 5) {
    //     // Convert search query to vector
    //     const embedding = await this.generateEmbedding(query);

    //     // Convert to pgvector format string
    //     const vectorString = `[${embedding.join(',')}]`;

    //     // Find documents ordered by vector distance (closest first)
    //     const results = await this.prisma.$queryRaw<any[]>`
    //   SELECT 
    //     id, 
    //     content, 
    //     "createdAt",
    //     embedding <-> ${vectorString}::vector AS distance
    //   FROM "Document"
    //   ORDER BY distance ASC
    //   LIMIT ${limit}
    // `;

    //     return results;
    // }

    private ollama: Ollama;

    constructor(private prisma: PrismaService) {
        this.ollama = new Ollama({ host: 'http://localhost:11434' });
    }

    async generateEmbedding(text: string): Promise<number[]> {
        const response = await this.ollama.embeddings({
            model: 'nomic-embed-text',
            prompt: text,
        });

        return response.embedding; // 768 numbers
    }

    // rest of the code stays exactly the same
    async createDocument(content: string) {
        const embedding = await this.generateEmbedding(content);
        const vectorString = `[${embedding.join(',')}]`;

        const result = await this.prisma.$queryRaw<any[]>`
      INSERT INTO "Document" (content, embedding, "createdAt")
      VALUES (${content}, ${vectorString}::vector, NOW())
      RETURNING id, content, "createdAt"
    `;

        return result[0];
    }

    async searchDocuments(query: string, limit: number = 5) {
        const embedding = await this.generateEmbedding(query);
        const vectorString = `[${embedding.join(',')}]`;

        const results = await this.prisma.$queryRaw<any[]>`
          SELECT 
            id, 
            content, 
            "createdAt",
            embedding <=> ${vectorString}::vector AS distance
          FROM "Document"
          ORDER BY distance ASC
          LIMIT ${limit}
        `;

        return results;
    }
}