#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para actualizar passwords de usuarios de prueba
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

# Hash para "Proveedor123!"
PROVEEDOR_HASH = '$2b$10$X.efdoekLWcN.bHK3g4YgenY/k3.2BFZf40jnOg5pKNz1.TlPCO8a'

def main():
    """Actualizar passwords"""

    print("\n" + "="*60)
    print("ACTUALIZANDO PASSWORDS")
    print("="*60)

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        print("\nConexion exitosa!")

        # Actualizar proveedores y auditores
        usuarios = ['proveedor1', 'proveedor2', 'proveedor.admin', 'auditor1', 'auditor.senior', 'auditor.jefe']

        for username in usuarios:
            cursor.execute(
                "UPDATE sist_usuarios SET password_hash = %s WHERE username = %s",
                (PROVEEDOR_HASH, username)
            )
            print(f"[OK] Password actualizado para: {username}")

        conn.commit()

        print("\n" + "="*60)
        print("PASSWORDS ACTUALIZADOS CORRECTAMENTE")
        print("="*60)
        print("\nTodos los usuarios ahora tienen el password: Proveedor123!")

        cursor.close()
        conn.close()

        return 0

    except mysql.connector.Error as err:
        print(f"\n[ERROR] {err}")
        return 1

if __name__ == '__main__':
    exit(main())
