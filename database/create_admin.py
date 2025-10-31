#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para crear el usuario admin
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

PASSWORD_HASH = '$2b$10$ytun0eE5N9OwUFcEuu4u..ErVofpkERrTy0AtZ1d2VwsXS12Yh886'

def main():
    """Crear usuario admin"""
    print("="*60)
    print("CREANDO USUARIO ADMIN")
    print("="*60)

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        print("\nConexion exitosa!")

        # Verificar si el usuario admin ya existe
        cursor.execute("SELECT id_usuario FROM sist_usuarios WHERE username = 'admin'")
        existing = cursor.fetchone()

        if existing:
            print(f"\n[INFO] Usuario 'admin' ya existe con ID: {existing[0]}")
            print("Actualizando password...")

            cursor.execute("""
                UPDATE sist_usuarios
                SET password_hash = %s,
                    email_verificado = 1,
                    activo = 1
                WHERE username = 'admin'
            """, (PASSWORD_HASH,))
            conn.commit()

            print("[OK] Password actualizado!")
            user_id = existing[0]
        else:
            print("\n[INFO] Creando nuevo usuario 'admin'...")

            cursor.execute("""
                INSERT INTO sist_usuarios (
                    id_obra_social,
                    username,
                    email,
                    password_hash,
                    nombre,
                    apellido,
                    activo,
                    email_verificado
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                1,  # id_obra_social
                'admin',
                'admin@aproos.com',
                PASSWORD_HASH,
                'Administrador',
                'Sistema',
                1,  # activo
                1   # email_verificado
            ))
            conn.commit()

            user_id = cursor.lastrowid
            print(f"[OK] Usuario creado con ID: {user_id}")

        # Asignar rol SUPER_ADMIN
        print("\nAsignando rol SUPER_ADMIN...")

        # Verificar si ya tiene el rol
        cursor.execute("""
            SELECT id_usuario_rol
            FROM sist_usuario_roles
            WHERE id_usuario = %s AND id_rol = 1
        """, (user_id,))

        if cursor.fetchone():
            print("[INFO] El usuario ya tiene el rol SUPER_ADMIN")
        else:
            cursor.execute("""
                INSERT INTO sist_usuario_roles (id_usuario, id_rol)
                VALUES (%s, %s)
            """, (user_id, 1))
            conn.commit()
            print("[OK] Rol SUPER_ADMIN asignado!")

        print("\n" + "="*60)
        print("SETUP COMPLETADO EXITOSAMENTE")
        print("="*60)
        print(f"\nCredenciales de acceso:")
        print(f"  Usuario: admin")
        print(f"  Password: Admin123!")
        print(f"  ID: {user_id}")
        print(f"  Obra Social ID: 1")
        print(f"  Rol: SUPER_ADMIN")

        print("\n[NEXT] Ahora puedes iniciar el frontend y hacer login!")

        cursor.close()
        conn.close()

        return 0

    except mysql.connector.Error as err:
        print(f"\n[ERROR] {err}")
        return 1

if __name__ == '__main__':
    exit(main())
