import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Warehouse } from '../warehouses/entities/warehouse.entity';
import { Product } from '../products/entities/product.entity';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { UserRole } from '../common/enums';

async function seed() {
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'inventario',
    password: process.env.DB_PASSWORD || 'inventario_secret',
    database: process.env.DB_DATABASE || 'inventario_db',
    entities: [User, Warehouse, Product, StockLevel],
    synchronize: true,
  });

  await ds.initialize();
  console.log('🌱 Iniciando seed...');

  const userRepo = ds.getRepository(User);
  const whRepo = ds.getRepository(Warehouse);
  const prodRepo = ds.getRepository(Product);
  const stockRepo = ds.getRepository(StockLevel);

  if (!(await userRepo.findOne({ where: { email: 'admin@inventariopro.com' } }))) {
    await userRepo.save([
      {
        email: 'admin@inventariopro.com',
        password: await bcrypt.hash('Admin123!', 10),
        firstName: 'Administrador',
        lastName: 'Sistema',
        role: UserRole.ADMIN,
      },
      {
        email: 'operador@inventariopro.com',
        password: await bcrypt.hash('Operador123!', 10),
        firstName: 'Juan',
        lastName: 'Operador',
        role: UserRole.OPERATOR,
      },
      {
        email: 'gerente@inventariopro.com',
        password: await bcrypt.hash('Gerente123!', 10),
        firstName: 'María',
        lastName: 'Gerente',
        role: UserRole.MANAGER,
      },
    ]);
    console.log('✅ Usuarios creados');
  }

  let wh1 = await whRepo.findOne({ where: { code: 'ALM-01' } });
  if (!wh1) {
    wh1 = await whRepo.save({
      code: 'ALM-01',
      name: 'Almacén Central',
      address: 'Av. Industrial 1500',
      city: 'Ciudad de México',
    });
    await whRepo.save({
      code: 'ALM-02',
      name: 'Almacén Norte',
      address: 'Blvd. Logístico 800',
      city: 'Monterrey',
    });
    console.log('✅ Almacenes creados');
  }

  const wh2 = await whRepo.findOne({ where: { code: 'ALM-02' } });

  const productsData = [
    { sku: 'PROD-001', name: 'Laptop Pro 15"', barcode: '7501234567890', category: 'Electrónica', cost: 8500, salePrice: 12999, minStock: 5, unit: 'pza' },
    { sku: 'PROD-002', name: 'Monitor 27" 4K', barcode: '7501234567891', category: 'Electrónica', cost: 3200, salePrice: 4999, minStock: 8, unit: 'pza' },
    { sku: 'PROD-003', name: 'Teclado Mecánico RGB', barcode: '7501234567892', category: 'Periféricos', cost: 450, salePrice: 899, minStock: 15, unit: 'pza' },
    { sku: 'PROD-004', name: 'Mouse Inalámbrico', barcode: '7501234567893', category: 'Periféricos', cost: 180, salePrice: 349, minStock: 20, unit: 'pza' },
    { sku: 'PROD-005', name: 'Cable HDMI 2m', barcode: '7501234567894', category: 'Accesorios', cost: 45, salePrice: 99, minStock: 50, unit: 'pza' },
    { sku: 'PROD-006', name: 'Impresora Láser', barcode: '7501234567895', category: 'Oficina', cost: 2800, salePrice: 4299, minStock: 3, unit: 'pza' },
    { sku: 'PROD-007', name: 'Resma Papel A4', barcode: '7501234567896', category: 'Oficina', cost: 85, salePrice: 129, minStock: 100, unit: 'paq' },
    { sku: 'PROD-008', name: 'Silla Ergonómica', barcode: '7501234567897', category: 'Mobiliario', cost: 2200, salePrice: 3599, minStock: 4, unit: 'pza' },
  ];

  for (const pd of productsData) {
    let product = await prodRepo.findOne({ where: { sku: pd.sku } });
    if (!product) {
      product = await prodRepo.save(pd);
      await stockRepo.save([
        { productId: product.id, warehouseId: wh1!.id, quantity: Math.floor(Math.random() * 50) + 10 },
        { productId: product.id, warehouseId: wh2!.id, quantity: Math.floor(Math.random() * 30) + 5 },
      ]);
    }
  }
  console.log('✅ Productos y stock inicial creados');

  console.log('\n📋 Credenciales de acceso:');
  console.log('   Admin:    admin@inventariopro.com / Admin123!');
  console.log('   Gerente:  gerente@inventariopro.com / Gerente123!');
  console.log('   Operador: operador@inventariopro.com / Operador123!');

  await ds.destroy();
}

seed().catch((e) => {
  console.error('Error en seed:', e);
  process.exit(1);
});
