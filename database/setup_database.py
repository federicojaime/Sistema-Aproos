#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Script para ejecutar los archivos SQL en la base de datos remota
"""

import mysql.connector
import os

# Configuración de la base de datos
DB_CONFIG = {
    'host': 'srv1597.hstgr.io',
    'port': 3306,
    'user': 'u565673608_AltaLuna',
    'password': '/?t0Awn@7T',
    'database': 'u565673608_AltaLuna'
}

# Archivos SQL a ejecutar en orden
SQL_FILES = [
    '01_init_database.sql',
    '02_pacientes_empadronamiento.sql',
    '03_notificaciones_historial.sql',
    '04_seed_data.sql'
]

def execute_sql_file(cursor, filepath):
    """Ejecuta un archivo SQL"""
    print(f"\n{'='*60}")
    print(f"Ejecutando: {os.path.basename(filepath)}")
    print(f"{'='*60}")

    with open(filepath, 'r', encoding='utf-8') as file:
        sql_content = file.read()

    # Dividir por punto y coma, ignorando los que están dentro de comillas
    statements = []
    current_statement = []
    in_string = False
    string_char = None

    for line in sql_content.split('\n'):
        # Ignorar comentarios
        if line.strip().startswith('--') or line.strip().startswith('#'):
            continue

        # Agregar línea al statement actual
        for char in line:
            if char in ('"', "'") and not in_string:
                in_string = True
                string_char = char
            elif char == string_char and in_string:
                in_string = False
                string_char = None

            current_statement.append(char)

            if char == ';' and not in_string:
                statements.append(''.join(current_statement))
                current_statement = []

        current_statement.append('\n')

    # Agregar el último statement si existe
    if current_statement:
        statements.append(''.join(current_statement))

    # Ejecutar cada statement
    executed = 0
    errors = 0

    for i, statement in enumerate(statements, 1):
        statement = statement.strip()
        if not statement or statement == ';':
            continue

        try:
            # Ejecutar statement
            cursor.execute(statement)
            executed += 1
            print(f"  [OK] Statement {executed} ejecutado correctamente")
        except mysql.connector.Error as err:
            errors += 1
            print(f"  [ERROR] Statement {i}: {err}")
            # Continuar con el siguiente statement
            continue

    print(f"\nResumen: {executed} statements ejecutados, {errors} errores")
    return executed, errors

def main():
    """Función principal"""
    print("\n" + "="*60)
    print("SETUP DE BASE DE DATOS APROOS")
    print("="*60)
    print(f"\nConectando a: {DB_CONFIG['host']}")
    print(f"Base de datos: {DB_CONFIG['database']}")

    try:
        # Conectar a la base de datos
        connection = mysql.connector.connect(**DB_CONFIG)
        cursor = connection.cursor()

        print("Conexion exitosa!\n")

        # Obtener directorio actual
        script_dir = os.path.dirname(os.path.abspath(__file__))

        total_executed = 0
        total_errors = 0

        # Ejecutar cada archivo SQL
        for sql_file in SQL_FILES:
            filepath = os.path.join(script_dir, sql_file)

            if not os.path.exists(filepath):
                print(f"[ADVERTENCIA] Archivo no encontrado: {sql_file}")
                continue

            executed, errors = execute_sql_file(cursor, filepath)
            total_executed += executed
            total_errors += errors

            # Commit después de cada archivo
            connection.commit()
            print(f"Cambios guardados\n")

        print("\n" + "="*60)
        print("SETUP COMPLETADO")
        print("="*60)
        print(f"Total statements ejecutados: {total_executed}")
        print(f"Total errores: {total_errors}")
        print("\nSiguiente paso: Actualizar el password del usuario admin")
        print("   Ejecutar: node backend/scripts/hashPassword.js")

    except mysql.connector.Error as err:
        print(f"\n[ERROR] Error de conexion: {err}")
        return 1

    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'connection' in locals():
            connection.close()
            print("\nConexion cerrada")

    return 0

if __name__ == '__main__':
    exit(main())
