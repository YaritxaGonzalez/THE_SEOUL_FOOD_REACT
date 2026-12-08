import { useEffect, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import Image from '../atoms/Image';
import Text from '../atoms/Text';

function ProductForm({ form, onChange, onSubmit }) {
  const fileInput = useRef(null);
  const [preview, setPreview] = useState(null);

  // Vista previa de la imagen elegida (se libera la URL al cambiar o salir)
  useEffect(() => {
    if (!form.imageFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(form.imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.imageFile]);

  return (
    <Form onSubmit={onSubmit} style={{ maxWidth: '28rem' }}>
      <Input className="mb-3" name="name" placeholder="Nombre del producto" value={form.name} onChange={onChange} required />
      <Input className="mb-3" type="number" min="0" name="price" placeholder="Precio" value={form.price} onChange={onChange} required />
      <Input className="mb-3" type="number" min="0" name="stock" placeholder="Stock" value={form.stock} onChange={onChange} required />
      <Input className="mb-3" name="description" placeholder="Descripción" value={form.description} onChange={onChange} />

      <Form.Group className="mb-3">
        {/* Selector de archivo oculto: lo abre el botón */}
        <Form.Control
          ref={fileInput}
          type="file"
          name="imageFile"
          accept="image/*"
          aria-label="Imagen del producto"
          onChange={onChange}
          hidden
        />
        <Button type="button" className="neon-submit" onClick={() => fileInput.current.click()}>
          Subir imagen del producto
        </Button>

        <Text variant="small" className="d-block neon-file-name mt-2">
          {form.imageFile ? form.imageFile.name : 'Ninguna imagen seleccionada (máx. 2 MB)'}
        </Text>
        {preview && <Image src={preview} alt="Vista previa del producto" className="neon-preview mt-2" />}
      </Form.Group>

      <Button type="submit" className="neon-submit">Agregar producto</Button>
    </Form>
  );
}

export default ProductForm;