import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';
import { StockMovement } from '../movements/entities/stock-movement.entity';
import { KardexEntry } from '../kardex/entities/kardex-entry.entity';
import { Product } from '../products/entities/product.entity';
import { MovementType } from '../common/enums';

@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(StockMovement) private movementRepo: Repository<StockMovement>,
    @InjectRepository(KardexEntry) private kardexRepo: Repository<KardexEntry>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  async exportMovementsExcel(filters: {
    from?: string;
    to?: string;
    warehouseId?: string;
  }): Promise<Buffer> {
    const movements = await this.getMovements(filters);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Movimientos');

    sheet.columns = [
      { header: 'Fecha', key: 'date', width: 20 },
      { header: 'Tipo', key: 'type', width: 12 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Producto', key: 'product', width: 30 },
      { header: 'Almacén', key: 'warehouse', width: 20 },
      { header: 'Cantidad', key: 'quantity', width: 12 },
      { header: 'Stock Anterior', key: 'prev', width: 14 },
      { header: 'Stock Nuevo', key: 'new', width: 14 },
      { header: 'Referencia', key: 'ref', width: 15 },
      { header: 'Usuario', key: 'user', width: 20 },
    ];

    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E3A5F' },
    };
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    for (const m of movements) {
      sheet.addRow({
        date: m.createdAt.toLocaleString('es'),
        type: m.type.toUpperCase(),
        sku: m.product?.sku,
        product: m.product?.name,
        warehouse: m.warehouse?.name,
        quantity: Number(m.quantity),
        prev: Number(m.previousStock),
        new: Number(m.newStock),
        ref: m.reference || '',
        user: m.user ? `${m.user.firstName} ${m.user.lastName}` : '',
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async exportKardexExcel(productId: string, warehouseId?: string): Promise<Buffer> {
    const qb = this.kardexRepo
      .createQueryBuilder('k')
      .leftJoinAndSelect('k.product', 'product')
      .leftJoinAndSelect('k.warehouse', 'warehouse')
      .where('k.productId = :pid', { pid: productId })
      .orderBy('k.createdAt', 'ASC');

    if (warehouseId) qb.andWhere('k.warehouseId = :wid', { wid: warehouseId });
    const entries = await qb.getMany();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Kardex');
    const product = entries[0]?.product || (await this.productRepo.findOne({ where: { id: productId } }));

    sheet.addRow([`KARDEX - ${product?.name || ''} (${product?.sku || ''})`]);
    sheet.addRow([]);

    sheet.columns = [
      { header: 'Fecha', key: 'date', width: 20 },
      { header: 'Tipo', key: 'type', width: 12 },
      { header: 'Entrada', key: 'in', width: 12 },
      { header: 'Salida', key: 'out', width: 12 },
      { header: 'Saldo', key: 'balance', width: 12 },
      { header: 'Costo Unit.', key: 'cost', width: 12 },
      { header: 'Valor Total', key: 'value', width: 14 },
      { header: 'Referencia', key: 'ref', width: 15 },
    ];

    const headerRow = sheet.getRow(3);
    headerRow.font = { bold: true };

    for (const e of entries) {
      sheet.addRow({
        date: e.createdAt.toLocaleString('es'),
        type: e.type,
        in: Number(e.entrada),
        out: Number(e.salida),
        balance: Number(e.saldo),
        cost: Number(e.unitCost),
        value: Number(e.totalValue),
        ref: e.reference || '',
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async exportMovementsPdf(filters: {
    from?: string;
    to?: string;
    warehouseId?: string;
  }): Promise<Buffer> {
    const movements = await this.getMovements(filters);
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(18).text('InventarioPro - Reporte de Movimientos', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es')}`, { align: 'right' });
      doc.moveDown();

      const typeLabels: Record<MovementType, string> = {
        [MovementType.IN]: 'ENTRADA',
        [MovementType.OUT]: 'SALIDA',
        [MovementType.TRANSFER]: 'TRANSFER',
        [MovementType.ADJUSTMENT]: 'AJUSTE',
      };

      for (const m of movements.slice(0, 100)) {
        doc
          .fontSize(9)
          .text(
            `${m.createdAt.toLocaleDateString('es')} | ${typeLabels[m.type]} | ${m.product?.sku} - ${m.product?.name} | ${m.warehouse?.name} | Cant: ${m.quantity} | Ref: ${m.reference || '-'}`,
          );
      }

      doc.end();
    });
  }

  private async getMovements(filters: {
    from?: string;
    to?: string;
    warehouseId?: string;
  }) {
    const qb = this.movementRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.product', 'product')
      .leftJoinAndSelect('m.warehouse', 'warehouse')
      .leftJoinAndSelect('m.user', 'user')
      .orderBy('m.createdAt', 'DESC');

    if (filters.from) qb.andWhere('m.createdAt >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('m.createdAt <= :to', { to: filters.to });
    if (filters.warehouseId) qb.andWhere('m.warehouseId = :wid', { wid: filters.warehouseId });

    return qb.getMany();
  }
}
