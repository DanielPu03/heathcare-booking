const crypto = require('crypto');
const https = require('https');

class VNPAYService {
  constructor() {
    this.tmnCode = process.env.VNP_TMN_CODE;
    this.hashSecret = process.env.VNP_HASH_SECRET;

    // Payment URL
    this.vnpUrl = process.env.VNP_URL;

    // Return URL
    this.returnUrl = process.env.VNP_RETURN_URL;

    // IPN URL
    this.ipnUrl = process.env.VNP_IPN_URL;

    // VNPay Refund API
    this.apiUrl =
      process.env.VNP_API_URL ||
      'https://sandbox.vnpayment.vn/merchant_webapi/api/transaction';
  }

  /**
   * Create VNPay payment URL
   *
   * @param {number} amount - Amount in VND
   * @param {string} orderId - Order ID / Booking Code
   * @param {string} orderInfo - Order description
   * @param {string} ipAddr - Client IP
   * @param {string} locale - Language (vn, en)
   *
   * @returns {string} VNPay payment URL
   */
  createPaymentUrl(
    amount,
    orderId,
    orderInfo = '',
    ipAddr = '127.0.0.1',
    locale = 'vn'
  ) {
    const date = new Date();

    const createDate = this.formatDate(date);

    const expireDate = this.formatDate(
      new Date(date.getTime() + 15 * 60 * 1000)
    );

    let vnp_Params = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: this.tmnCode,
      vnp_Locale: locale,
      vnp_CurrCode: 'VND',
      vnp_TxnRef: orderId,
      vnp_OrderInfo:
        orderInfo || `Thanh toan dat kham ${orderId}`,
      vnp_OrderType: 'billpayment',
      vnp_Amount: Math.round(Number(amount) * 100),
      vnp_ReturnUrl: this.returnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
      vnp_ExpireDate: expireDate,
    };

    // Sort parameters for payment URL
    vnp_Params = this.sortObject(vnp_Params);

    // Create signature data
    const signData = this.queryStringify(vnp_Params);

    // HMAC SHA512
    const secureHash = this.hmacSHA512(
      this.hashSecret,
      signData
    );

    vnp_Params.vnp_SecureHash = secureHash;

    // Create final payment URL
    const vnpUrl =
      `${this.vnpUrl}?${this.queryStringify(vnp_Params)}`;

    return vnpUrl;
  }

  /**
   * Verify VNPay return signature
   *
   * @param {object} params
   * @returns {boolean}
   */
  verifyReturn(params) {
    const receivedParams = { ...params };

    const secureHash = receivedParams.vnp_SecureHash;

    delete receivedParams.vnp_SecureHash;
    delete receivedParams.vnp_SecureHashType;

    const sortedParams = this.sortObject(receivedParams);

    const signData = this.queryStringify(sortedParams);

    const mySecureHash = this.hmacSHA512(
      this.hashSecret,
      signData
    );

    return secureHash === mySecureHash;
  }

  /**
   * Process VNPay IPN
   *
   * @param {object} params
   * @returns {object}
   */
  processIpn(params) {
    const isValid = this.verifyReturn(params);

    if (!isValid) {
      return {
        RspCode: '97',
        Message: 'Invalid signature',
      };
    }

    const orderId = params.vnp_TxnRef;

    const responseCode = params.vnp_ResponseCode;

    const transactionStatus =
      params.vnp_TransactionStatus;

    if (
      responseCode === '00' &&
      transactionStatus === '00'
    ) {
      return {
        RspCode: '00',
        Message: 'Success',
        orderId,
      };
    }

    return {
      RspCode: '99',
      Message: 'Fail',
      orderId,
    };
  }

  /**
   * Format date to VNPay format
   *
   * yyyyMMddHHmmss
   *
   * Example:
   * 20260804153025
   *
   * @param {Date} date
   * @returns {string}
   */
  formatDate(date) {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    const hours = String(
      date.getHours()
    ).padStart(2, '0');

    const minutes = String(
      date.getMinutes()
    ).padStart(2, '0');

    const seconds = String(
      date.getSeconds()
    ).padStart(2, '0');

    return (
      `${year}` +
      `${month}` +
      `${day}` +
      `${hours}` +
      `${minutes}` +
      `${seconds}`
    );
  }

  /**
   * Sort object by key
   *
   * Used for VNPay payment URL
   *
   * @param {object} obj
   * @returns {object}
   */
  sortObject(obj) {
    const sorted = {};

    const keys = [];

    for (const key in obj) {
      if (
        Object.prototype.hasOwnProperty.call(
          obj,
          key
        )
      ) {
        keys.push(
          encodeURIComponent(key)
        );
      }
    }

    keys.sort();

    for (let i = 0; i < keys.length; i++) {
      sorted[keys[i]] =
        encodeURIComponent(
          obj[keys[i]]
        ).replace(/%20/g, '+');
    }

    return sorted;
  }

  /**
   * Convert object to query string
   *
   * @param {object} obj
   * @returns {string}
   */
  queryStringify(obj) {
    const str = [];

    for (const key in obj) {
      if (
        Object.prototype.hasOwnProperty.call(
          obj,
          key
        )
      ) {
        str.push(
          `${key}=${obj[key]}`
        );
      }
    }

    return str.join('&');
  }

  /**
   * HMAC SHA512
   *
   * @param {string} secret
   * @param {string} data
   * @returns {string}
   */
  hmacSHA512(secret, data) {
    return crypto
      .createHmac('sha512', secret)
      .update(data)
      .digest('hex');
  }

  /**
   * Call VNPay Refund API
   *
   * VNPay Refund API:
   *
   * POST
   * https://sandbox.vnpayment.vn/merchant_webapi/api/transaction
   *
   * @param {object} options
   * @returns {Promise<object>}
   */
  refund({
    amount,
    txnRef,
    transactionNo,
    transactionDate,
    createBy,
    ipAddr,
    orderInfo,
  }) {
    /*
     * Validate required data
     */

    if (!this.tmnCode) {
      return Promise.reject(
        new Error('Missing VNP_TMN_CODE')
      );
    }

    if (!this.hashSecret) {
      return Promise.reject(
        new Error('Missing VNP_HASH_SECRET')
      );
    }

    if (!txnRef) {
      return Promise.reject(
        new Error('Missing txnRef')
      );
    }

    if (!amount || Number(amount) <= 0) {
      return Promise.reject(
        new Error('Invalid refund amount')
      );
    }

    /*
     * Convert transaction date
     *
     * VNPay format:
     * yyyyMMddHHmmss
     */

    const txDate =
      transactionDate instanceof Date
        ? transactionDate
        : new Date(transactionDate);

    if (Number.isNaN(txDate.getTime())) {
      return Promise.reject(
        new Error('Invalid transactionDate')
      );
    }

    /*
     * Create date
     */

    const createDate = new Date();

    /*
     * VNPay amount:
     *
     * 100,000 VND
     * =>
     * 10,000,000
     */

    const vnpAmount = Math.round(
      Number(amount) * 100
    );

    /*
     * Request ID
     *
     * VNPay requires unique request ID.
     */

    const requestId = crypto.randomUUID
      ? crypto
          .randomUUID()
          .replace(/-/g, '')
          .substring(0, 32)
      : Date.now().toString();

    /*
     * Fixed values
     */

    const version = '2.1.0';

    const command = 'refund';

    /*
     * Transaction type:
     *
     * 02 = Full refund
     * 03 = Partial refund
     */

    const transactionType = '02';

    /*
     * Format dates
     */

    const transactionDateFormatted =
      this.formatDate(txDate);

    const createDateFormatted =
      this.formatDate(createDate);

    /*
     * Make sure values are strings
     */

    const safeTransactionNo =
      transactionNo
        ? String(transactionNo)
        : '';

    const safeCreateBy =
      createBy
        ? String(createBy)
        : 'system';

    const safeIpAddr =
      ipAddr
        ? String(ipAddr)
        : '127.0.0.1';

    const safeOrderInfo =
      orderInfo
        ? String(orderInfo)
        : `Hoan tien giao dich ${txnRef}`;

    /*
     * IMPORTANT:
     *
     * Refund checksum is NOT generated
     * using sortObject().
     *
     * It must follow the exact order:
     *
     * vnp_RequestId
     * vnp_Version
     * vnp_Command
     * vnp_TmnCode
     * vnp_TransactionType
     * vnp_TxnRef
     * vnp_Amount
     * vnp_TransactionNo
     * vnp_TransactionDate
     * vnp_CreateBy
     * vnp_CreateDate
     * vnp_IpAddr
     * vnp_OrderInfo
     */

    const signData = [
      requestId,
      version,
      command,
      this.tmnCode,
      transactionType,
      String(txnRef),
      String(vnpAmount),
      safeTransactionNo,
      transactionDateFormatted,
      safeCreateBy,
      createDateFormatted,
      safeIpAddr,
      safeOrderInfo,
    ].join('|');

    /*
     * Create SecureHash
     */

    const secureHash =
      this.hmacSHA512(
        this.hashSecret,
        signData
      );

    /*
     * Request body
     *
     * Refund API expects JSON
     */

    const body = {
      vnp_RequestId: requestId,
      vnp_Version: version,
      vnp_Command: command,
      vnp_TmnCode: this.tmnCode,
      vnp_TransactionType: transactionType,
      vnp_TxnRef: txnRef,
      vnp_Amount: vnpAmount,
      vnp_OrderInfo: safeOrderInfo,
      vnp_TransactionNo: safeTransactionNo,
      vnp_TransactionDate:
        transactionDateFormatted,
      vnp_CreateBy: safeCreateBy,
      vnp_CreateDate:
        createDateFormatted,
      vnp_IpAddr: safeIpAddr,
      vnp_SecureHash: secureHash,
    };

    /*
     * Refund API URL
     */

    const url = new URL(
      this.apiUrl
    );

    /*
     * Convert body to JSON
     */

    const postData =
      JSON.stringify(body);

    /*
     * Debug log
     *
     * DO NOT log hashSecret.
     */

    console.log(
      '========== VNPay REFUND =========='
    );

    console.log(
      'Refund URL:',
      this.apiUrl
    );

    console.log(
      'Refund Request:',
      {
        ...body,
        vnp_SecureHash:
          '[HIDDEN]',
      }
    );

    console.log(
      'Refund Sign Data:',
      signData
    );

    console.log(
      '==================================='
    );

    /*
     * Send HTTPS request
     */

    return new Promise(
      (resolve, reject) => {
        const req =
          https.request(
            url,
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json',

                'Content-Length':
                  Buffer.byteLength(
                    postData
                  ),
              },
            },

            (res) => {
              let raw = '';

              res.setEncoding(
                'utf8'
              );

              res.on(
                'data',
                (chunk) => {
                  raw += chunk;
                }
              );

              res.on(
                'end',
                () => {
                  if (res.statusCode >= 400) {
                    resolve({
                      vnp_ResponseCode: '99',
                      vnp_Message: `VNPay từ chối yêu cầu hoàn tiền (HTTP ${res.statusCode}). Vui lòng kiểm tra cấu hình merchant hoặc liên hệ VNPay.`,
                    });
                    return;
                  }

                  /*
                   * Try parse JSON
                   */

                  try {
                    const data =
                      JSON.parse(raw);

                    resolve(data);

                    return;
                  } catch (error) {
                    /*
                     * VNPay returned
                     * non-JSON response
                     */

                    resolve({
                      vnp_ResponseCode:
                        String(
                          res.statusCode
                        ),

                      vnp_Message:
                        raw,
                    });
                  }
                }
              );
            }
          );

        /*
         * HTTPS error
         */

        req.on(
          'error',
          (error) => {
            console.error(
              'VNPay Refund HTTPS Error:',
              error
            );

            reject(error);
          }
        );

        /*
         * Send request body
         */

        req.write(postData);

        req.end();
      }
    );
  }

  /**
   * Get VNPay response code meaning
   *
   * @param {string} code
   * @returns {string}
   */
  getResponseCodeMeaning(code) {
    const codes = {
      '00': 'Giao dịch thành công',

      '01':
        'Giao dịch chưa hoàn tất',

      '02':
        'Giao dịch bị lỗi',

      '04':
        'Giao dịch đảo (Khách hàng đã bị trừ tiền tại Ngân hàng nhưng giao dịch chưa thành công ở VNPAY)',

      '05':
        'VNPAY đang xử lý giao dịch này',

      '06':
        'VNPAY đã gửi yêu cầu sang ngân hàng nhưng chưa nhận được phản hồi',

      '07':
        'Hệ thống VNPAY đang bảo trì',

      '09':
        'Giao dịch bị hủy do khách hàng hủy',

      '10':
        'Khách hàng hủy giao dịch',

      '11':
        'Hết thời gian chờ thanh toán',

      '12':
        'Giao dịch bị hủy do vượt quá hạn mức',

      '24':
        'Giao dịch không hợp lệ',

      '51':
        'Tài khoản không đủ tiền',

      '65':
        'Tài khoản chưa được kích hoạt',

      '75':
        'Ngân hàng đang bảo trì',

      '79':
        'Ngân hàng từ chối giao dịch',

      '99':
        'Lỗi khác',
    };

    return (
      codes[code] ||
      'Mã không xác định'
    );
  }
}

module.exports = new VNPAYService();