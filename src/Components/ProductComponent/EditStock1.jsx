import React, { useEffect, useState } from 'react';
import { getProductById, stockUpdate } from '../../Services/ProductService';
import { useParams, useNavigate } from 'react-router-dom';
import { getSingleUserDetails } from '../../Services/LoginService';
import { generateId, saveTransaction } from '../../Services/TransactionService';

const EditStock1 = () => {
  const [newId, setNewId] = useState(0);
  const param = useParams();
  const [qty, setQty] = useState(0.0);
  const [flag, setFlag] = useState(0);
  const [mdate, setMdate] = useState(new Date());
  let navigate = useNavigate();
  const [transValue, setTransValue] = useState(null);
  const [error, setError] = useState(null);

  const [iUser, setIUser] = useState({
    username: "",
    personalName: "",
    password: "",
    email: "",
    role: "",
  });

  const [product, setProduct] = useState({
    productId: "",
    productName: "",
    sku: "",
    purchasePrice: 0.0,
    salesPrice: 0.0,
    reorderLevel: 0.0,
    stock: 0.0,
    vendorId: "",
  });

  const [transaction, setTransaction] = useState({
    transactionId: 0,
    transactionType: "",
    productId: "",
    rate: 0.0,
    quantity: 0.0,
    transactionValue: 0.0,
    userId: "",
    transactionDate: new Date(),
  });

  const setProductData = () => {
    getProductById(param.pid).then(response => {
      setProduct(response.data);
      setFlag(param.flag);
    });
  };

  const setUserData = () => {
    getSingleUserDetails().then(response => {
      setIUser(response.data);
    });
  };

  const setTransactionId = () => {
    generateId().then(response => {
      setNewId(response.data);
    });
  };

  useEffect(() => {
    setProductData();
    setUserData();
    setTransactionId();
    transaction.transactionId = newId;
    transaction.productId = product.productId;
    transaction.userId = iUser.username;
  }, []);

  const returnBack = () => {
    if (iUser.role === "Admin")
      navigate('/AdProdRepo');
    else if (iUser.role === "Manager")
      navigate('/MngProdRepo');
  };

  
  const handleQtyChange = (event) => {
    setQty(event.target.value);
    
    const rate = flag === "1" ? product.purchasePrice : product.salesPrice;
    setTransValue(parseFloat(rate) * parseFloat(event.target.value || 0));
  };

 
  const handleTransactionChange = (event) => {
    const { name, value } = event.target;
    setTransaction({ ...transaction, [name]: value });
  };

  const stockEdit = (event) => {
    event.preventDefault();
    if (flag === "1") {
      transaction.transactionType = "IN";
      transaction.rate = product.purchasePrice;
    }
    else if (flag === "2") {
      transaction.transactionType = "OUT";
      transaction.rate = product.salesPrice;
    }
    transaction.quantity = qty;
    setTransValue(parseFloat(transaction.rate) * parseFloat(transaction.quantity));
    transaction.transactionValue = parseFloat(transaction.rate) * parseFloat(transaction.quantity);
    transaction.transactionId = newId; 
    
    let balance = product.stock - qty;
    if (balance <= product.reorderLevel)
      setError("Product reached to Re-Order Level....")

    
    stockUpdate(product, qty, flag).then(() => {
      
      saveTransaction(transaction).then(() => {
        alert("Stock Updated and Transaction Saved");
        returnBack();
      });
    });
  };

  return (
    <div>
      <br></br>
      <div className='card col-md-6 offset-md-3 '>
        <div className="card-body">
          {
            parseInt(flag) === 1 ? <h3 className="text-center"><u>Product Purchase</u></h3> : <h3 className="text-center">Product Issue</h3>
          }
          <div className="row">
            <label>Product Id: &nbsp;
              {product.productId}
            </label>
          </div>
          <div className="row">
            <label>SKU: &nbsp;
              {product.sku}
            </label>
          </div>
          <div className="row">
            <label>Product Name: &nbsp;
              {product.productName}
            </label>
          </div>
          <div className="row">
            <label>Purchase Price: &nbsp;
              {product.purchasePrice}
            </label>
          </div>
          <div className="row">
            <label>Sales Price: &nbsp;
              {product.salesPrice}
            </label>
          </div>
          <div className="row">
            <label>Reorder Level: &nbsp;
              {product.reorderLevel}
            </label>
          </div>
          <div className="row">
            <label>Stock: &nbsp;
              {product.stock}
            </label>
          </div>
          <div className="row">
            <label>Vendor: &nbsp;
              {product.vendorId}
            </label>
          </div>
          
          
          {error && <div className="alert alert-danger mt-2">{error}</div>}
          
      
          <div className="form-group mt-3">
            <label><b>Transaction ID:</b></label>
            <input
              type="text"
              className="form-control"
              value={newId}
              readOnly
            />
          </div>

          <div className="form-group mt-3">
            <label><b>Transaction Date:</b></label>
            <input
              type="date"
              name="transactionDate"
              className="form-control"
              value={transaction.transactionDate.toISOString().slice(0, 10)}
              onChange={handleTransactionChange}
            />
          </div>

          <div className="form-group mt-3">
            <b>
              <label>{parseInt(flag) === 1 ? "Enter Purchased Quantity:" : "Enter Issued Quantity:"}</label>
            </b>
            <input
              type="number"
              placeholder="Enter quantity"
              name="qty"
              className="form-control"
              value={qty}
              onChange={handleQtyChange}
              min="0"
            />
          </div>

       
          <div className="form-group mt-3">
            <label><b>Transaction Value:</b></label>
            <input
              type="text"
              className="form-control"
              value={transValue ? transValue.toFixed(2) : "0.00"}
              readOnly
            />
          </div>

          <div className="text-center mt-4">
            <button className="btn btn-success" onClick={stockEdit}>Save </button>
            &nbsp;&nbsp;&nbsp;&nbsp;
            <button className="btn btn-secondary" onClick={returnBack}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditStock1;