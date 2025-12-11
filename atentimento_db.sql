-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: atendimento_db
-- ------------------------------------------------------
-- Server version	8.0.44

drop database if exists atendimento_db;
CREATE DATABASE atendimento_db /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */;;
USE atendimento_db;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `calls_history`
--

DROP TABLE IF EXISTS `calls_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calls_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `ticket_id` bigint DEFAULT NULL,
  `called_at` datetime DEFAULT NULL,
  `guiche` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calls_history`
--

LOCK TABLES `calls_history` WRITE;
/*!40000 ALTER TABLE `calls_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `calls_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `external_id` varchar(50) DEFAULT NULL,
  `type` char(2) DEFAULT NULL,
  `seq` int DEFAULT NULL,
  `date` date DEFAULT NULL,
  `time_created` datetime DEFAULT NULL,
  `status` enum('pending','called','attended','discarded') DEFAULT NULL,
  `called_at` datetime DEFAULT NULL,
  `attended_at` datetime DEFAULT NULL,
  `guiche` varchar(20) DEFAULT NULL,
  `tm_seconds` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES (1,'251211-SP01','SP',1,'2025-12-11','2025-12-11 00:14:28','pending',NULL,NULL,NULL,NULL),(2,'251211-SP02','SP',2,'2025-12-11','2025-12-11 00:15:08','pending',NULL,NULL,NULL,NULL),(3,'251211-SP03','SP',3,'2025-12-11','2025-12-11 00:16:09','pending',NULL,NULL,NULL,NULL),(4,'251211-SP04','SP',4,'2025-12-11','2025-12-11 00:19:07','pending',NULL,NULL,NULL,NULL),(5,'251211-SP05','SP',5,'2025-12-11','2025-12-11 00:19:07','pending',NULL,NULL,NULL,NULL),(6,'251211-SP06','SP',6,'2025-12-11','2025-12-11 00:19:08','pending',NULL,NULL,NULL,NULL),(7,'251211-SP07','SP',7,'2025-12-11','2025-12-11 00:19:08','pending',NULL,NULL,NULL,NULL),(8,'251211-SP08','SP',8,'2025-12-11','2025-12-11 00:19:09','pending',NULL,NULL,NULL,NULL),(9,'251211-SP09','SP',9,'2025-12-11','2025-12-11 00:19:09','pending',NULL,NULL,NULL,NULL),(10,'251211-SP10','SP',10,'2025-12-11','2025-12-11 00:19:09','pending',NULL,NULL,NULL,NULL),(11,'251211-SG01','SG',1,'2025-12-11','2025-12-11 00:19:11','pending',NULL,NULL,NULL,NULL),(12,'251211-SE01','SE',1,'2025-12-11','2025-12-11 00:19:12','pending',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `senha_hash` varchar(255) DEFAULT NULL,
  `tipo` enum('admin','atendente','guiche') DEFAULT 'admin',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Admin','admin@sistema.com','$2a$10$5k9SklFmJ4bcOMhBwPnIXe9JfyzWMhjWgaP3efXVJi1kwJXyfmDwW','admin');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-11  1:50:11
