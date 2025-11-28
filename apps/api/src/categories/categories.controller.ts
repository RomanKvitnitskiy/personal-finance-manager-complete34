import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Controller('categories')
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  async findAll(@Request() req, @Query('type') type?: 'income' | 'expense') {
    if (type) {
      return this.categoriesService.findByType(req.user.userId, type);
    }
    return this.categoriesService.findAll(req.user.userId);
  }

  @Post()
  async create(@Request() req, @Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(req.user.userId, createCategoryDto);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.categoriesService.findById(id, req.user.userId);
  }

  @Patch(':id')
  async update(@Request() req, @Param('id') id: string, @Body() updateData: Partial<CreateCategoryDto>) {
    return this.categoriesService.update(id, req.user.userId, updateData);
  }

  @Delete(':id')
  async delete(@Request() req, @Param('id') id: string) {
    await this.categoriesService.delete(id, req.user.userId);
    return { message: 'Category deleted successfully' };
  }
}
