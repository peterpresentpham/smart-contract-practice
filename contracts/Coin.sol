// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface ERC20Interface {
  function totalSupply() external view returns (uint256);

  function balanceOf(address tokenOwner) external view returns (uint256 balance);

  function allowance(address tokenOwner, address spender) external view returns (uint256 remaining);

  function transfer(address to, uint256 tokens) external returns (bool success);

  function approve(address spender, uint256 tokens) external returns (bool success);

  function transferFrom(address from, address to, uint256 tokens) external returns (bool success);

  event Transfer(address indexed from, address indexed to, uint256 tokens);
  event Approval(address indexed tokenOwner, address indexed spender, uint256 tokens);
}

contract Coin is ERC20Interface {
  string public symbol;
  string public name;
  uint8 public decimals;
  uint256 public _totalSupply;
  address public minter;

  mapping(address => uint256) public balances;
  mapping(address => mapping(address => uint256)) allowed;

  constructor() {
    minter = msg.sender;
    symbol = 'PHP';
    name = 'PHP';
    decimals = 9;
    _totalSupply = 0;
    balances[minter] = _totalSupply;
    emit Transfer(address(0), minter, _totalSupply);
  }

  function totalSupply() public view returns (uint256) {
    return _totalSupply - balances[address(0)];
  }

  function mint(address receiver, uint256 amount) public {
    require(msg.sender == minter, 'not minter');
    _totalSupply += amount;
    balances[receiver] += amount;
    emit Transfer(address(0), receiver, amount);
  }

  function transfer(address to, uint256 tokens) public returns (bool success) {
    balances[msg.sender] -= tokens;
    balances[to] += tokens;
    emit Transfer(msg.sender, to, tokens);
    return true;
  }

  function approve(address spender, uint256 tokens) public returns (bool success) {
    allowed[msg.sender][spender] = tokens;
    emit Approval(msg.sender, spender, tokens);
    return true;
  }

  function transferFrom(address from, address to, uint256 tokens) public returns (bool success) {
    balances[from] -= tokens;
    allowed[from][msg.sender] -= tokens;
    balances[to] += tokens;
    emit Transfer(from, to, tokens);
    return true;
  }

  function allowance(address tokenOwner, address spender) public view returns (uint256 remaining) {
    return allowed[tokenOwner][spender];
  }

  function balanceOf(address account) external view returns (uint256) {
    return balances[account];
  }
}
