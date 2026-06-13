import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) { }

    // POST /documents
    // Body: { "content": "Chicken biryani - spicy rice dish" }
    @Post()
    async create(@Body('content') content: string) {
        return this.documentsService.createDocument(content);
    }

    // GET /documents/search?q=something spicy for dinner
    @Get('search')
    async search(@Query('q') query: string) {
        return this.documentsService.searchDocuments(query);
    }
}