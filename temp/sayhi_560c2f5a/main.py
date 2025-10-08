from flask import Flask, request, jsonify
app = Flask(__name__)
@app.get('/')
def saludar():
    nombre = request.args.get('nombre', None)
    if not nombre:
        return jsonify({'error': "Debes enviar el parámetro 'nombre'"}), 400
    mensaje = f'Hello, {nombre}!'
    return jsonify({'mensaje': mensaje})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)