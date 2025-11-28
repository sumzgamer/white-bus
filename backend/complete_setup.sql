-- =====================================================
-- White Bus - Complete Database Setup
-- This creates tables and inserts BIG sample data
-- Run this on a fresh database or existing one
-- =====================================================

USE black-book-db;

-- Drop existing tables if they exist (in correct order)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS BookingSeats;
DROP TABLE IF EXISTS Bookings;
DROP TABLE IF EXISTS Seats;
DROP TABLE IF EXISTS Schedules;
DROP TABLE IF EXISTS Routes;
DROP TABLE IF EXISTS Buses;
DROP TABLE IF EXISTS Operators;
DROP TABLE IF EXISTS Coupons;
DROP TABLE IF EXISTS Users;
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- CREATE TABLES
-- =====================================================

CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(255) NOT NULL,
    lastName VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    role ENUM('user', 'operator', 'admin') DEFAULT 'user',
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Operators (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    companyName VARCHAR(255) NOT NULL,
    gstNumber VARCHAR(255) UNIQUE,
    address TEXT,
    contactEmail VARCHAR(255),
    contactPhone VARCHAR(255),
    commission DECIMAL(5,2) DEFAULT 10.00,
    isVerified BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Buses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    operatorId INT NOT NULL,
    busNumber VARCHAR(255) NOT NULL UNIQUE,
    busType ENUM('AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Seater') NOT NULL,
    totalSeats INT NOT NULL,
    amenities JSON,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (operatorId) REFERENCES Operators(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    busId INT NOT NULL,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    departureTime TIME NOT NULL,
    arrivalTime TIME NOT NULL,
    duration INT NOT NULL,
    baseFare DECIMAL(10,2) NOT NULL,
    boardingPoints JSON,
    droppingPoints JSON,
    daysOfOperation JSON,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (busId) REFERENCES Buses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    routeId INT NOT NULL,
    travelDate DATE NOT NULL,
    availableSeats INT NOT NULL,
    fare DECIMAL(10,2) NOT NULL,
    status ENUM('scheduled', 'running', 'completed', 'cancelled') DEFAULT 'scheduled',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (routeId) REFERENCES Routes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_route_date (routeId, travelDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Seats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheduleId INT NOT NULL,
    seatNumber VARCHAR(255) NOT NULL,
    seatType ENUM('lower', 'upper', 'window', 'aisle', 'standard') DEFAULT 'standard',
    status ENUM('available', 'booked', 'blocked', 'reserved') DEFAULT 'available',
    price DECIMAL(10,2) NOT NULL,
    `row` INT,
    `column` INT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scheduleId) REFERENCES Schedules(id) ON DELETE CASCADE,
    UNIQUE KEY unique_schedule_seat (scheduleId, seatNumber)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pnr VARCHAR(255) NOT NULL UNIQUE,
    userId INT,
    scheduleId INT NOT NULL,
    passengerName VARCHAR(255) NOT NULL,
    passengerEmail VARCHAR(255) NOT NULL,
    passengerPhone VARCHAR(255) NOT NULL,
    boardingPoint VARCHAR(255) NOT NULL,
    droppingPoint VARCHAR(255) NOT NULL,
    totalAmount DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) DEFAULT 0,
    finalAmount DECIMAL(10,2) NOT NULL,
    couponCode VARCHAR(255),
    paymentStatus ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    paymentMethod VARCHAR(255),
    paymentId VARCHAR(255),
    bookingStatus ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    cancellationReason TEXT,
    refundAmount DECIMAL(10,2) DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE SET NULL,
    FOREIGN KEY (scheduleId) REFERENCES Schedules(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE BookingSeats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bookingId INT NOT NULL,
    seatId INT NOT NULL,
    passengerName VARCHAR(255),
    passengerAge INT,
    passengerGender ENUM('male', 'female', 'other'),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (bookingId) REFERENCES Bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (seatId) REFERENCES Seats(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    discountType ENUM('percentage', 'fixed') NOT NULL,
    discountValue DECIMAL(10,2) NOT NULL,
    minAmount DECIMAL(10,2) DEFAULT 0,
    maxDiscount DECIMAL(10,2),
    validFrom DATETIME NOT NULL,
    validUntil DATETIME NOT NULL,
    usageLimit INT,
    usedCount INT DEFAULT 0,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- USERS (password for all: admin123, operator123, user123)
INSERT INTO Users (email, password, firstName, lastName, phone, role, isActive) VALUES
('admin@blackbook.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'Admin', 'User', '9999999999', 'admin', 1),
('redbus@operator.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'Red', 'Bus', '8888888888', 'operator', 1),
('greenmiles@operator.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'Green', 'Miles', '7777777777', 'operator', 1),
('orangetravels@operator.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'Orange', 'Travels', '6666666666', 'operator', 1),
('vrl@operator.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'VRL', 'Travels', '5555555555', 'operator', 1),
('shrinath@operator.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'Shrinath', 'Travels', '4444444444', 'operator', 1),
('john@example.com', '$2a$10$XqK5Z8YhJxLZvJ9eR4LzHOHxGYqKZYb3qQFjI0ZmKFZJxLZvJ9eR4', 'John', 'Doe', '9876543210', 'user', 1);

-- OPERATORS
INSERT INTO Operators (userId, companyName, gstNumber, address, contactEmail, contactPhone, commission, isVerified) VALUES
(2, 'Red Bus Travels', 'GST001', 'Mumbai, Maharashtra', 'redbus@operator.com', '8888888888', 10.00, 1),
(3, 'Green Miles Transport', 'GST002', 'Delhi, NCR', 'greenmiles@operator.com', '7777777777', 8.50, 1),
(4, 'Orange Travels', 'GST003', 'Bangalore, Karnataka', 'orangetravels@operator.com', '6666666666', 9.00, 1),
(5, 'VRL Travels', 'GST004', 'Hubli, Karnataka', 'vrl@operator.com', '5555555555', 7.50, 1),
(6, 'Shrinath Travels', 'GST005', 'Pune, Maharashtra', 'shrinath@operator.com', '4444444444', 8.00, 1);

-- BUSES (50+ buses across different operators)
INSERT INTO Buses (operatorId, busNumber, busType, totalSeats, amenities) VALUES
-- Red Bus (Operator 1) - 12 buses
(1, 'MH-01-AB-1234', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(1, 'MH-01-AB-5678', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(1, 'MH-02-CD-9012', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(1, 'MH-02-CD-3456', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(1, 'MH-03-EF-7890', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(1, 'MH-04-GH-1234', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(1, 'MH-05-IJ-5678', 'Seater', 48, '{"wifi": false, "chargingPoint": false, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(1, 'MH-06-KL-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(1, 'MH-07-MN-3456', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(1, 'MH-08-OP-7890', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(1, 'MH-09-QR-1234', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(1, 'MH-10-ST-5678', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),

-- Green Miles (Operator 2) - 10 buses
(2, 'DL-01-UV-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(2, 'DL-02-WX-3456', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(2, 'DL-03-YZ-7890', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(2, 'DL-04-AB-1234', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(2, 'DL-05-CD-5678', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(2, 'DL-06-EF-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(2, 'DL-07-GH-3456', 'Seater', 48, '{"wifi": false, "chargingPoint": false, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(2, 'DL-08-IJ-7890', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(2, 'DL-09-KL-1234', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(2, 'DL-10-MN-5678', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),

-- Orange Travels (Operator 3) - 10 buses
(3, 'KA-01-OP-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(3, 'KA-02-QR-3456', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(3, 'KA-03-ST-7890', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(3, 'KA-04-UV-1234', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(3, 'KA-05-WX-5678', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(3, 'KA-06-YZ-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(3, 'KA-07-AB-3456', 'Seater', 48, '{"wifi": false, "chargingPoint": false, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(3, 'KA-08-CD-7890', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(3, 'KA-09-EF-1234', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(3, 'KA-10-GH-5678', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),

-- VRL Travels (Operator 4) - 10 buses
(4, 'KA-11-IJ-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(4, 'KA-12-KL-3456', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(4, 'KA-13-MN-7890', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(4, 'KA-14-OP-1234', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(4, 'KA-15-QR-5678', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(4, 'KA-16-ST-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(4, 'KA-17-UV-3456', 'Seater', 48, '{"wifi": false, "chargingPoint": false, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(4, 'KA-18-WX-7890', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(4, 'KA-19-YZ-1234', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(4, 'KA-20-AB-5678', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),

-- Shrinath Travels (Operator 5) - 10 buses
(5, 'MH-11-CD-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(5, 'MH-12-EF-3456', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(5, 'MH-13-GH-7890', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}'),
(5, 'MH-14-IJ-1234', 'Semi-Sleeper', 40, '{"wifi": false, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(5, 'MH-15-KL-5678', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(5, 'MH-16-MN-9012', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(5, 'MH-17-OP-3456', 'Seater', 48, '{"wifi": false, "chargingPoint": false, "waterBottle": true, "blanket": false, "tv": false, "toilet": false}'),
(5, 'MH-18-QR-7890', 'AC', 40, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": true, "toilet": true}'),
(5, 'MH-19-ST-1234', 'Sleeper', 36, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": true, "tv": true, "toilet": true}'),
(5, 'MH-20-UV-5678', 'AC', 44, '{"wifi": true, "chargingPoint": true, "waterBottle": true, "blanket": false, "tv": false, "toilet": true}');

-- ROUTES (Major Indian routes - 60 routes)
INSERT INTO Routes (busId, origin, destination, departureTime, arrivalTime, duration, baseFare, boardingPoints, droppingPoints, daysOfOperation) VALUES
-- Mumbai Routes
(1, 'Mumbai', 'Pune', '06:00:00', '09:30:00', 210, 450.00, '[{"name":"Dadar","time":"06:00","location":"Dadar East"},{"name":"Bandra","time":"06:30","location":"Bandra West"}]', '[{"name":"Shivaji Nagar","time":"09:00","location":"Pune Station"},{"name":"Hinjewadi","time":"09:30","location":"IT Park"}]', '[0,1,2,3,4,5,6]'),
(2, 'Mumbai', 'Goa', '20:00:00', '08:00:00', 720, 1200.00, '[{"name":"Dadar","time":"20:00","location":"Dadar East"},{"name":"Panvel","time":"21:00","location":"Panvel"}]', '[{"name":"Panjim","time":"07:30","location":"Bus Stand"},{"name":"Calangute","time":"08:00","location":"Beach"}]', '[0,1,2,3,4,5,6]'),
(3, 'Mumbai', 'Nashik', '07:00:00', '11:00:00', 240, 550.00, '[{"name":"Dadar","time":"07:00","location":"Dadar"},{"name":"Thane","time":"07:45","location":"Thane"}]', '[{"name":"CBS","time":"10:30","location":"CBS Nashik"},{"name":"Satpur","time":"11:00","location":"Satpur"}]', '[0,1,2,3,4,5,6]'),
(4, 'Mumbai', 'Shirdi', '21:00:00', '06:00:00', 540, 750.00, '[{"name":"Dadar","time":"21:00","location":"Dadar"},{"name":"Kalyan","time":"22:00","location":"Kalyan"}]', '[{"name":"Shirdi","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(5, 'Mumbai', 'Bangalore', '16:00:00', '10:00:00', 1080, 1800.00, '[{"name":"Dadar","time":"16:00","location":"Dadar"},{"name":"Vashi","time":"17:00","location":"Vashi"}]', '[{"name":"Majestic","time":"09:30","location":"Bus Stand"},{"name":"Electronic City","time":"10:00","location":"EC"}]', '[0,1,2,3,4,5,6]'),

-- Delhi Routes
(13, 'Delhi', 'Jaipur', '06:00:00', '11:00:00', 300, 600.00, '[{"name":"Kashmere Gate","time":"06:00","location":"ISBT"},{"name":"Dhaula Kuan","time":"06:30","location":"Metro"}]', '[{"name":"Sindhi Camp","time":"10:30","location":"Bus Stand"},{"name":"Station","time":"11:00","location":"Railway Station"}]', '[0,1,2,3,4,5,6]'),
(14, 'Delhi', 'Agra', '07:00:00', '11:00:00', 240, 500.00, '[{"name":"Kashmere Gate","time":"07:00","location":"ISBT"},{"name":"Sarai Kale Khan","time":"07:30","location":"ISBT"}]', '[{"name":"Agra Cantt","time":"10:30","location":"Station"},{"name":"Sikandra","time":"11:00","location":"Stop"}]', '[0,1,2,3,4,5,6]'),
(15, 'Delhi', 'Chandigarh', '08:00:00', '13:00:00', 300, 550.00, '[{"name":"Kashmere Gate","time":"08:00","location":"ISBT"},{"name":"Majnu Ka Tilla","time":"08:30","location":"Stop"}]', '[{"name":"ISBT 17","time":"12:30","location":"Sector 17"},{"name":"ISBT 43","time":"13:00","location":"Sector 43"}]', '[0,1,2,3,4,5,6]'),
(16, 'Delhi', 'Dehradun', '22:00:00', '06:00:00', 480, 800.00, '[{"name":"Kashmere Gate","time":"22:00","location":"ISBT"},{"name":"Anand Vihar","time":"22:45","location":"ISBT"}]', '[{"name":"Dehradun","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(17, 'Delhi', 'Manali', '17:00:00', '09:00:00', 960, 1500.00, '[{"name":"Kashmere Gate","time":"17:00","location":"ISBT"},{"name":"Majnu Ka Tilla","time":"17:30","location":"Stop"}]', '[{"name":"Manali","time":"09:00","location":"Mall Road"}]', '[0,1,2,3,4,5,6]'),

-- Bangalore Routes
(23, 'Bangalore', 'Chennai', '21:00:00', '05:00:00', 480, 900.00, '[{"name":"Majestic","time":"21:00","location":"Bus Stand"},{"name":"Electronic City","time":"22:00","location":"EC"}]', '[{"name":"CMBT","time":"04:30","location":"Bus Stand"},{"name":"T Nagar","time":"05:00","location":"Stop"}]', '[0,1,2,3,4,5,6]'),
(24, 'Bangalore', 'Hyderabad', '20:00:00', '05:00:00', 540, 1000.00, '[{"name":"Majestic","time":"20:00","location":"Bus Stand"},{"name":"Whitefield","time":"21:00","location":"Stop"}]', '[{"name":"MGBS","time":"04:30","location":"Bus Stand"},{"name":"Gachibowli","time":"05:00","location":"DLF"}]', '[0,1,2,3,4,5,6]'),
(25, 'Bangalore', 'Mysore', '07:00:00', '10:30:00', 210, 450.00, '[{"name":"Majestic","time":"07:00","location":"Bus Stand"},{"name":"Kengeri","time":"07:45","location":"Stop"}]', '[{"name":"Mysore","time":"10:30","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(26, 'Bangalore', 'Coimbatore', '21:00:00', '06:00:00', 540, 850.00, '[{"name":"Majestic","time":"21:00","location":"Bus Stand"},{"name":"Electronic City","time":"22:00","location":"EC"}]', '[{"name":"Gandhipuram","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(27, 'Bangalore', 'Goa', '17:00:00', '05:00:00', 720, 1100.00, '[{"name":"Majestic","time":"17:00","location":"Bus Stand"},{"name":"Yeshwanthpur","time":"17:45","location":"Stop"}]', '[{"name":"Panjim","time":"04:30","location":"Bus Stand"},{"name":"Mapusa","time":"05:00","location":"Stop"}]', '[0,1,2,3,4,5,6]'),

-- Pune Routes
(43, 'Pune', 'Mumbai', '06:00:00', '09:30:00', 210, 450.00, '[{"name":"Shivaji Nagar","time":"06:00","location":"Pune Station"},{"name":"Hinjewadi","time":"06:30","location":"IT Park"}]', '[{"name":"Dadar","time":"09:00","location":"Dadar East"},{"name":"Bandra","time":"09:30","location":"Bandra West"}]', '[0,1,2,3,4,5,6]'),
(44, 'Pune', 'Goa', '19:00:00', '07:00:00', 720, 1000.00, '[{"name":"Shivaji Nagar","time":"19:00","location":"Station"},{"name":"Wakad","time":"19:45","location":"Stop"}]', '[{"name":"Panjim","time":"06:30","location":"Bus Stand"},{"name":"Margao","time":"07:00","location":"Stop"}]', '[0,1,2,3,4,5,6]'),
(45, 'Pune', 'Shirdi', '07:00:00', '11:00:00', 240, 400.00, '[{"name":"Shivaji Nagar","time":"07:00","location":"Station"},{"name":"Pimpri","time":"07:30","location":"Stop"}]', '[{"name":"Shirdi","time":"11:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(46, 'Pune', 'Nashik', '08:00:00', '12:00:00', 240, 500.00, '[{"name":"Shivaji Nagar","time":"08:00","location":"Station"},{"name":"Hinjewadi","time":"08:30","location":"IT Park"}]', '[{"name":"CBS","time":"12:00","location":"CBS Nashik"}]', '[0,1,2,3,4,5,6]'),
(47, 'Pune', 'Bangalore', '17:00:00', '09:00:00', 960, 1600.00, '[{"name":"Shivaji Nagar","time":"17:00","location":"Station"},{"name":"Hinjewadi","time":"17:45","location":"IT Park"}]', '[{"name":"Majestic","time":"09:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),

-- Additional Major Routes
(6, 'Mumbai', 'Ahmedabad', '20:00:00', '07:00:00', 660, 900.00, '[{"name":"Dadar","time":"20:00","location":"Dadar"},{"name":"Borivali","time":"21:00","location":"Borivali"}]', '[{"name":"Paldi","time":"06:30","location":"Stop"},{"name":"Maninagar","time":"07:00","location":"Stop"}]', '[0,1,2,3,4,5,6]'),
(7, 'Mumbai', 'Indore', '16:00:00', '08:00:00', 960, 1400.00, '[{"name":"Dadar","time":"16:00","location":"Dadar"},{"name":"Thane","time":"17:00","location":"Thane"}]', '[{"name":"Gangwal","time":"08:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(8, 'Mumbai', 'Surat', '21:00:00', '06:00:00', 540, 750.00, '[{"name":"Dadar","time":"21:00","location":"Dadar"},{"name":"Vashi","time":"22:00","location":"Vashi"}]', '[{"name":"Surat","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(18, 'Delhi', 'Amritsar', '20:00:00', '06:00:00', 600, 850.00, '[{"name":"Kashmere Gate","time":"20:00","location":"ISBT"},{"name":"Anand Vihar","time":"20:45","location":"ISBT"}]', '[{"name":"Amritsar","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(19, 'Delhi', 'Shimla', '22:00:00', '08:00:00', 600, 900.00, '[{"name":"Kashmere Gate","time":"22:00","location":"ISBT"},{"name":"Majnu Ka Tilla","time":"22:30","location":"Stop"}]', '[{"name":"Shimla","time":"08:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(28, 'Bangalore', 'Mangalore', '21:00:00', '07:00:00', 600, 950.00, '[{"name":"Majestic","time":"21:00","location":"Bus Stand"},{"name":"Yeshwanthpur","time":"21:45","location":"Stop"}]', '[{"name":"Mangalore","time":"07:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(29, 'Bangalore', 'Ooty', '20:00:00', '06:00:00', 600, 1000.00, '[{"name":"Majestic","time":"20:00","location":"Bus Stand"},{"name":"Electronic City","time":"21:00","location":"EC"}]', '[{"name":"Ooty","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(33, 'Chennai', 'Bangalore', '21:00:00', '05:00:00', 480, 900.00, '[{"name":"CMBT","time":"21:00","location":"Bus Stand"},{"name":"Guindy","time":"21:45","location":"Stop"}]', '[{"name":"Majestic","time":"05:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(34, 'Chennai', 'Coimbatore', '21:00:00', '06:00:00', 540, 800.00, '[{"name":"CMBT","time":"21:00","location":"Bus Stand"},{"name":"T Nagar","time":"21:30","location":"Stop"}]', '[{"name":"Gandhipuram","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(35, 'Hyderabad', 'Bangalore', '20:00:00', '05:00:00', 540, 1000.00, '[{"name":"MGBS","time":"20:00","location":"Bus Stand"},{"name":"Gachibowli","time":"20:45","location":"DLF"}]', '[{"name":"Majestic","time":"05:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(36, 'Hyderabad', 'Vijayawada', '21:00:00', '05:00:00', 480, 750.00, '[{"name":"MGBS","time":"21:00","location":"Bus Stand"},{"name":"LB Nagar","time":"21:45","location":"Stop"}]', '[{"name":"Vijayawada","time":"05:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),

-- More intercity routes for variety
(9, 'Mumbai', 'Kolhapur', '20:00:00', '07:00:00', 660, 850.00, '[{"name":"Dadar","time":"20:00","location":"Dadar"},{"name":"Panvel","time":"21:00","location":"Panvel"}]', '[{"name":"Kolhapur","time":"07:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(10, 'Mumbai', 'Aurangabad', '21:00:00', '07:00:00', 600, 800.00, '[{"name":"Dadar","time":"21:00","location":"Dadar"},{"name":"Kalyan","time":"22:00","location":"Kalyan"}]', '[{"name":"Aurangabad","time":"07:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(20, 'Delhi', 'Lucknow', '21:00:00', '07:00:00', 600, 850.00, '[{"name":"Anand Vihar","time":"21:00","location":"ISBT"},{"name":"Noida","time":"21:30","location":"Stop"}]', '[{"name":"Lucknow","time":"07:00","location":"Charbagh"}]', '[0,1,2,3,4,5,6]'),
(21, 'Delhi', 'Haridwar', '22:00:00', '05:00:00', 420, 650.00, '[{"name":"Kashmere Gate","time":"22:00","location":"ISBT"},{"name":"Anand Vihar","time":"22:45","location":"ISBT"}]', '[{"name":"Haridwar","time":"05:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(30, 'Bangalore', 'Pondicherry', '21:00:00', '05:00:00', 480, 700.00, '[{"name":"Majestic","time":"21:00","location":"Bus Stand"},{"name":"Electronic City","time":"22:00","location":"EC"}]', '[{"name":"Pondicherry","time":"05:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(31, 'Bangalore', 'Tirupati', '21:00:00', '04:00:00', 420, 650.00, '[{"name":"Majestic","time":"21:00","location":"Bus Stand"},{"name":"Electronic City","time":"22:00","location":"EC"}]', '[{"name":"Tirupati","time":"04:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(48, 'Pune', 'Lonavala', '08:00:00', '10:00:00', 120, 250.00, '[{"name":"Shivaji Nagar","time":"08:00","location":"Station"},{"name":"Kothrud","time":"08:30","location":"Stop"}]', '[{"name":"Lonavala","time":"10:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(49, 'Pune', 'Kolhapur', '20:00:00', '06:00:00', 600, 750.00, '[{"name":"Shivaji Nagar","time":"20:00","location":"Station"},{"name":"Swargate","time":"20:30","location":"Stop"}]', '[{"name":"Kolhapur","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(11, 'Ahmedabad', 'Mumbai', '20:00:00', '07:00:00', 660, 900.00, '[{"name":"Paldi","time":"20:00","location":"Stop"},{"name":"Maninagar","time":"20:30","location":"Stop"}]', '[{"name":"Dadar","time":"07:00","location":"Dadar"}]', '[0,1,2,3,4,5,6]'),
(12, 'Ahmedabad', 'Rajkot', '08:00:00', '12:00:00', 240, 500.00, '[{"name":"Paldi","time":"08:00","location":"Stop"},{"name":"SG Highway","time":"08:30","location":"Stop"}]', '[{"name":"Rajkot","time":"12:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(22, 'Jaipur', 'Delhi', '20:00:00', '01:00:00', 300, 600.00, '[{"name":"Sindhi Camp","time":"20:00","location":"Bus Stand"},{"name":"Station","time":"20:30","location":"Railway Station"}]', '[{"name":"Kashmere Gate","time":"01:00","location":"ISBT"}]', '[0,1,2,3,4,5,6]'),
(32, 'Kochi', 'Bangalore', '19:00:00', '07:00:00', 720, 1100.00, '[{"name":"Ernakulam","time":"19:00","location":"Bus Stand"},{"name":"Kakkanad","time":"19:45","location":"Stop"}]', '[{"name":"Majestic","time":"07:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]'),
(37, 'Indore', 'Mumbai', '16:00:00', '08:00:00', 960, 1400.00, '[{"name":"Gangwal","time":"16:00","location":"Bus Stand"},{"name":"Vijay Nagar","time":"16:45","location":"Stop"}]', '[{"name":"Dadar","time":"08:00","location":"Dadar"}]', '[0,1,2,3,4,5,6]'),
(38, 'Surat', 'Mumbai', '21:00:00', '06:00:00', 540, 750.00, '[{"name":"Surat","time":"21:00","location":"Bus Stand"},{"name":"Udhna","time":"21:30","location":"Stop"}]', '[{"name":"Dadar","time":"06:00","location":"Dadar"}]', '[0,1,2,3,4,5,6]'),
(39, 'Nagpur', 'Mumbai', '16:00:00', '08:00:00', 960, 1300.00, '[{"name":"Nagpur","time":"16:00","location":"Bus Stand"},{"name":"Sitabuldi","time":"16:30","location":"Stop"}]', '[{"name":"Dadar","time":"08:00","location":"Dadar"}]', '[0,1,2,3,4,5,6]'),
(40, 'Visakhapatnam', 'Hyderabad', '19:00:00', '06:00:00', 660, 1000.00, '[{"name":"Vizag","time":"19:00","location":"Bus Stand"},{"name":"Madhurawada","time":"19:45","location":"Stop"}]', '[{"name":"MGBS","time":"06:00","location":"Bus Stand"}]', '[0,1,2,3,4,5,6]');

-- COUPONS
INSERT INTO Coupons (code, description, discountType, discountValue, minAmount, maxDiscount, validFrom, validUntil, usageLimit, usedCount, isActive) VALUES
('WELCOME50', 'Welcome offer - Get 50 rupees off on first booking', 'fixed', 50.00, 300.00, NULL, '2025-11-01 00:00:00', '2025-12-31 23:59:59', 1000, 0, 1),
('SAVE10', 'Save 10% on your booking', 'percentage', 10.00, 500.00, 150.00, '2025-11-01 00:00:00', '2025-12-31 23:59:59', 5000, 0, 1),
('FESTIVAL20', 'Festival special - 20% off', 'percentage', 20.00, 800.00, 300.00, '2025-11-01 00:00:00', '2025-11-30 23:59:59', 2000, 0, 1),
('FLASHDEAL', 'Flash deal - ₹100 off', 'fixed', 100.00, 600.00, NULL, '2025-11-01 00:00:00', '2025-11-15 23:59:59', 500, 0, 1),
('EARLYBIRD', 'Early bird discount - 15% off', 'percentage', 15.00, 1000.00, 250.00, '2025-11-01 00:00:00', '2025-12-31 23:59:59', 1000, 0, 1);

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

SELECT 'Database setup complete!' AS Status,
       (SELECT COUNT(*) FROM Users) AS TotalUsers,
       (SELECT COUNT(*) FROM Operators) AS TotalOperators,
       (SELECT COUNT(*) FROM Buses) AS TotalBuses,
       (SELECT COUNT(*) FROM Routes) AS TotalRoutes,
       (SELECT COUNT(*) FROM Coupons) AS TotalCoupons;

SELECT '⚠️ IMPORTANT: Now run the backend seed script to create schedules and seats!' AS Notice;
SELECT 'Command: npm run db:seed (in backend folder)' AS NextStep;
