#!/usr/bin/env tsx
import { storage } from "../server/storage";

const starlinkProducts = [
  {
    name: "Starlink Standard Kit",
    description: "Высокоскоростной интернет со спутников на низкой орбите Земли. В комплект входят: антенна Starlink, WiFi роутер, блок питания, кабели и монтажная стойка. Скорость до 200 Мбит/с.",
    price: "599.00",
    isActive: true
  },
  {
    name: "Starlink High Performance",
    description: "Высокопроизводительная спутниковая антенна для профессионального использования. Повышенная устойчивость к погодным условиям, скорость до 500 Мбит/с. Идеально для бизнеса и критически важных приложений.",
    price: "2500.00",
    isActive: true
  },
  {
    name: "Starlink Flat High Performance",
    description: "Плоская высокопроизводительная антенна для мобильного использования. Крепится на автомобили, яхты, дома на колесах. Работает в движении на скорости до 160 км/ч.",
    price: "2500.00",
    isActive: true
  },
  {
    name: "Starlink Mini",
    description: "Компактная портативная антенна Starlink размером с ноутбук. Встроенный WiFi роутер, питание от USB-C или 12В. Идеально для путешествий и мобильной работы.",
    price: "599.00",
    isActive: true
  },
  {
    name: "Starlink Ethernet Adapter",
    description: "Адаптер Ethernet для подключения к роутеру Starlink через проводное соединение. Обеспечивает стабильное подключение для критически важных устройств.",
    price: "25.00",
    isActive: true
  },
  {
    name: "Starlink Pole Mount",
    description: "Монтажная мачта для установки антенны Starlink. Регулируемая высота до 3 метров, оцинкованная сталь, устойчивость к ветру до 180 км/ч.",
    price: "150.00",
    isActive: true
  },
  {
    name: "Starlink Pivot Mount",
    description: "Поворотное крепление для точной настройки угла антенны. Позволяет оптимизировать прием сигнала в любых условиях. Совместимо со всеми моделями Starlink.",
    price: "40.00",
    isActive: true
  },
  {
    name: "Starlink Cable Routing Kit",
    description: "Комплект для прокладки кабелей включает: водонепроницаемые разъемы, кабельные каналы, герметики. Профессиональная установка без повреждения конструкций.",
    price: "35.00",
    isActive: true
  },
  {
    name: "Starlink RV Kit",
    description: "Специальный комплект для домов на колесах и кемперов. Включает портативную антенну, 12В адаптер питания, присоски для крепления к крыше.",
    price: "599.00",
    isActive: true
  },
  {
    name: "Starlink Maritime Kit",
    description: "Морской комплект для яхт и судов. Антенна с защитой от соленой воды, усиленное крепление, работа в открытом море до 22 км от берега.",
    price: "5000.00",
    isActive: true
  }
];

async function addProducts() {
  console.log("🚀 Добавление товаров Starlink...");
  
  try {
    // Check if products already exist
    const existingProducts = await storage.getProducts();
    if (existingProducts.length > 0) {
      console.log("⚠️  Товары уже существуют в базе данных. Пропускаем добавление.");
      return;
    }

    for (const productData of starlinkProducts) {
      const product = await storage.createProduct(productData);
      console.log(`✅ Добавлен товар: ${product.name} - $${product.price}`);
    }
    
    console.log("🎉 Все товары Starlink успешно добавлены!");
    
    // Display summary
    const allProducts = await storage.getActiveProducts();
    console.log(`\n📊 Всего активных товаров: ${allProducts.length}`);
    console.log("🛍️  Список товаров:");
    allProducts.forEach(p => {
      console.log(`   • ${p.name} - $${p.price}`);
    });
    
  } catch (error) {
    console.error("❌ Ошибка при добавлении товаров:", error);
    process.exit(1);
  }
}

// Run the script
addProducts()
  .then(() => {
    console.log("✨ Скрипт завершен успешно!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Критическая ошибка:", error);
    process.exit(1);
  });