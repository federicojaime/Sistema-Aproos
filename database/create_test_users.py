#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para crear usuarios de prueba: Proveedores, Auditores y Pacientes
"""

import mysql.connector

# Configuración de la base de datos
DB_CONFIG = {
    'host': 'srv1597.hstgr.io',
    'port': 3306,
    'user': 'u565673608_AltaLuna',
    'password': '/?t0Awn@7T',
    'database': 'u565673608_AltaLuna'
}

# Password hash para "Proveedor123!" (mismo que usamos para admin)
PASSWORD_HASH = '$2b$10$ytun0eE5N9OwUFcEuu4u..ErVofpkERrTy0AtZ1d2VwsXS12Yh886'

def create_users(cursor):
    """Crear usuarios de prueba"""

    print("\n" + "="*60)
    print("CREANDO USUARIOS DE PRUEBA")
    print("="*60)

    usuarios = [
        # PROVEEDORES
        {
            'username': 'proveedor1',
            'email': 'proveedor1@aproos.com',
            'nombre': 'Juan',
            'apellido': 'Pérez',
            'dni': '12345678',
            'telefono': '351-1234567',
            'rol': 7,  # PROVEEDOR
            'tipo': 'PROVEEDOR'
        },
        {
            'username': 'proveedor2',
            'email': 'proveedor2@aproos.com',
            'nombre': 'María',
            'apellido': 'González',
            'dni': '23456789',
            'telefono': '351-2345678',
            'rol': 7,  # PROVEEDOR
            'tipo': 'PROVEEDOR'
        },
        {
            'username': 'proveedor.admin',
            'email': 'proveedor.admin@aproos.com',
            'nombre': 'Carlos',
            'apellido': 'Rodríguez',
            'dni': '34567890',
            'telefono': '351-3456789',
            'rol': 6,  # PROVEEDOR_ADMIN
            'tipo': 'PROVEEDOR_ADMIN'
        },

        # AUDITORES
        {
            'username': 'auditor1',
            'email': 'auditor1@aproos.com',
            'nombre': 'Ana',
            'apellido': 'Martínez',
            'dni': '45678901',
            'telefono': '351-4567890',
            'rol': 5,  # AUDITOR
            'tipo': 'AUDITOR'
        },
        {
            'username': 'auditor.senior',
            'email': 'auditor.senior@aproos.com',
            'nombre': 'Roberto',
            'apellido': 'López',
            'dni': '56789012',
            'telefono': '351-5678901',
            'rol': 4,  # AUDITOR_SENIOR
            'tipo': 'AUDITOR_SENIOR'
        },
        {
            'username': 'auditor.jefe',
            'email': 'auditor.jefe@aproos.com',
            'nombre': 'Patricia',
            'apellido': 'Fernández',
            'dni': '67890123',
            'telefono': '351-6789012',
            'rol': 3,  # AUDITOR_JEFE
            'tipo': 'AUDITOR_JEFE'
        },
    ]

    created = 0

    for user in usuarios:
        # Verificar si ya existe
        cursor.execute("SELECT id_usuario FROM sist_usuarios WHERE username = %s", (user['username'],))
        existing = cursor.fetchone()

        if existing:
            print(f"[INFO] Usuario '{user['username']}' ya existe")
            user_id = existing[0]
        else:
            # Crear usuario
            cursor.execute("""
                INSERT INTO sist_usuarios (
                    id_obra_social,
                    username,
                    email,
                    password_hash,
                    nombre,
                    apellido,
                    dni,
                    telefono,
                    activo,
                    email_verificado
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                1,  # id_obra_social
                user['username'],
                user['email'],
                PASSWORD_HASH,
                user['nombre'],
                user['apellido'],
                user['dni'],
                user['telefono'],
                1,  # activo
                1   # email_verificado
            ))

            user_id = cursor.lastrowid
            print(f"[OK] Usuario '{user['username']}' creado con ID: {user_id}")
            created += 1

        # Asignar rol
        cursor.execute("""
            SELECT id_usuario_rol FROM sist_usuario_roles
            WHERE id_usuario = %s AND id_rol = %s
        """, (user_id, user['rol']))

        if not cursor.fetchone():
            cursor.execute("""
                INSERT INTO sist_usuario_roles (id_usuario, id_rol)
                VALUES (%s, %s)
            """, (user_id, user['rol']))
            print(f"  -> Rol {user['tipo']} asignado")

    return created

def create_patients(cursor):
    """Crear pacientes de prueba"""

    print("\n" + "="*60)
    print("CREANDO PACIENTES DE PRUEBA")
    print("="*60)

    pacientes = [
        {
            'nombre': 'Pedro',
            'apellido': 'Ramírez',
            'dni': '20123456',
            'fecha_nacimiento': '1985-03-15',
            'sexo': 'M',
            'telefono': '351-1111111',
            'email': 'pedro.ramirez@email.com',
            'direccion': 'Av. Colón 1234',
            'ciudad': 'Córdoba',
            'provincia': 'Córdoba',
            'codigo_postal': '5000',
        },
        {
            'nombre': 'Laura',
            'apellido': 'Díaz',
            'dni': '25234567',
            'fecha_nacimiento': '1990-07-22',
            'sexo': 'F',
            'telefono': '351-2222222',
            'email': 'laura.diaz@email.com',
            'direccion': 'Bv. San Juan 567',
            'ciudad': 'Córdoba',
            'provincia': 'Córdoba',
            'codigo_postal': '5000',
        },
        {
            'nombre': 'Jorge',
            'apellido': 'Sánchez',
            'dni': '18345678',
            'fecha_nacimiento': '1975-11-08',
            'sexo': 'M',
            'telefono': '351-3333333',
            'email': 'jorge.sanchez@email.com',
            'direccion': 'Calle 27 de Abril 890',
            'ciudad': 'Córdoba',
            'provincia': 'Córdoba',
            'codigo_postal': '5000',
        },
        {
            'nombre': 'Sofía',
            'apellido': 'Torres',
            'dni': '30456789',
            'fecha_nacimiento': '2000-05-30',
            'sexo': 'F',
            'telefono': '351-4444444',
            'email': 'sofia.torres@email.com',
            'direccion': 'Av. Vélez Sarsfield 2345',
            'ciudad': 'Córdoba',
            'provincia': 'Córdoba',
            'codigo_postal': '5000',
        },
        {
            'nombre': 'Miguel',
            'apellido': 'Castro',
            'dni': '22567890',
            'fecha_nacimiento': '1988-12-12',
            'sexo': 'M',
            'telefono': '351-5555555',
            'email': 'miguel.castro@email.com',
            'direccion': 'Bv. Illia 1122',
            'ciudad': 'Córdoba',
            'provincia': 'Córdoba',
            'codigo_postal': '5000',
        },
    ]

    created = 0

    for pac in pacientes:
        # Verificar si ya existe por DNI
        cursor.execute("SELECT id FROM rec_paciente WHERE dni = %s", (pac['dni'],))
        existing = cursor.fetchone()

        if existing:
            print(f"[INFO] Paciente DNI {pac['dni']} ({pac['nombre']} {pac['apellido']}) ya existe")
        else:
            # Crear paciente (usando estructura real de rec_paciente)
            cursor.execute("""
                INSERT INTO rec_paciente (
                    nombre,
                    apellido,
                    dni,
                    fecnac,
                    sexo,
                    telefono,
                    email,
                    calle,
                    ciudad,
                    provincia,
                    cpostal,
                    idobrasocial
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                pac['nombre'],
                pac['apellido'],
                pac['dni'],
                pac['fecha_nacimiento'],
                pac['sexo'],
                pac['telefono'],
                pac['email'],
                pac['direccion'],
                pac['ciudad'],
                pac['provincia'],
                pac['codigo_postal'],
                1  # idobrasocial - APM CORDOBA
            ))

            print(f"[OK] Paciente {pac['nombre']} {pac['apellido']} (DNI: {pac['dni']}) creado")
            created += 1

    return created

def main():
    """Función principal"""

    print("\n" + "="*60)
    print("SETUP DE USUARIOS Y PACIENTES DE PRUEBA")
    print("="*60)

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        print("\nConexion exitosa a la base de datos!")

        # Crear usuarios
        users_created = create_users(cursor)
        conn.commit()

        # Crear pacientes
        patients_created = create_patients(cursor)
        conn.commit()

        print("\n" + "="*60)
        print("SETUP COMPLETADO")
        print("="*60)
        print(f"\nUsuarios creados: {users_created}")
        print(f"Pacientes creados: {patients_created}")

        print("\n" + "="*60)
        print("CREDENCIALES DE ACCESO")
        print("="*60)
        print("\nTodos los usuarios tienen el password: Proveedor123!")
        print("\nPROVEEDORES:")
        print("  - Usuario: proveedor1 | Nombre: Juan Perez")
        print("  - Usuario: proveedor2 | Nombre: Maria Gonzalez")
        print("  - Usuario: proveedor.admin | Nombre: Carlos Rodriguez (Admin)")

        print("\nAUDITORES:")
        print("  - Usuario: auditor1 | Nombre: Ana Martinez")
        print("  - Usuario: auditor.senior | Nombre: Roberto Lopez (Senior)")
        print("  - Usuario: auditor.jefe | Nombre: Patricia Fernandez (Jefe)")

        print("\nADMINISTRADOR:")
        print("  - Usuario: admin | Password: Admin123!")

        print("\n" + "="*60)

        cursor.close()
        conn.close()

        return 0

    except mysql.connector.Error as err:
        print(f"\n[ERROR] {err}")
        return 1

if __name__ == '__main__':
    exit(main())
