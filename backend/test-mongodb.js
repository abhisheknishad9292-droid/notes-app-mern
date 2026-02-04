const mongoose = require('mongoose');

async function testMongoDBConnection() {
  console.log('🧪 Testing MongoDB Connection...\n');
  
  const connectionUri = 'mongodb://127.0.0.1:27017/notesapp';
  
  try {
    // Test basic connection
    console.log(`1. Connecting to: ${connectionUri}`);
    await mongoose.connect(connectionUri);
    console.log('   ✅ Connection successful!\n');
    
    // Check connection state
    console.log('2. Connection Details:');
    console.log(`   - State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
    console.log(`   - Host: ${mongoose.connection.host}`);
    console.log(`   - Port: ${mongoose.connection.port}`);
    console.log(`   - Database: ${mongoose.connection.name}\n`);
    
    // List databases
    console.log('3. Listing all databases:');
    const adminDb = mongoose.connection.db.admin();
    const dbs = await adminDb.listDatabases();
    
    dbs.databases.forEach(db => {
      console.log(`   📁 ${db.name} (${db.sizeOnDisk} bytes)`);
    });
    
    // Create test collection if doesn't exist
    console.log('\n4. Creating test collection...');
    const testCollection = mongoose.connection.db.collection('test_connection');
    await testCollection.insertOne({
      test: 'Connection test document',
      timestamp: new Date(),
      status: 'success'
    });
    console.log('   ✅ Test document inserted\n');
    
    // Count documents
    const count = await testCollection.countDocuments();
    console.log(`5. Test collection has ${count} document(s)`);
    
    // Clean up
    await testCollection.deleteMany({});
    console.log('   🧹 Test documents cleaned up\n');
    
    // Close connection
    await mongoose.connection.close();
    console.log('6. Connection closed gracefully');
    console.log('\n🎉 MongoDB Test Completed Successfully!');
    
  } catch (error) {
    console.error('\n❌ MongoDB Connection Test Failed:');
    console.error(`   Error: ${error.message}`);
    
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Is MongoDB installed?');
    console.log('2. Start MongoDB: mongod (in new terminal)');
    console.log('3. For Windows: Run Command Prompt as Administrator');
    console.log('4. Check if MongoDB service is running');
    console.log('5. Try: mongod --dbpath "C:\\data\\db"');
    
    process.exit(1);
  }
}

// Run the test
testMongoDBConnection();